/* ==========================================================================
   Beyond the Degree — Live Data Engine (js/data.js)
   --------------------------------------------------------------------------
   IMPORTANT: this loads the sheet via a <script> tag (JSONP), NOT fetch().
   Google's gviz endpoint does not send an Access-Control-Allow-Origin
   header, so a plain fetch() gets silently blocked by CORS once this site
   is running on a real domain (GitHub Pages) — it only appears to work
   when tested from a tool/server that ignores CORS. Loading it as a
   <script src> sidesteps that entirely, because script tags were never
   subject to the same-origin fetch/XHR restriction (this is the classic
   JSONP pattern, and it's what Google's endpoint is actually built for).

   Still no Apps Script deployment, no API key, no backend.

   Flow:
   1. window.projectData is set to FALLBACK immediately so charts/stats
      render instantly.
   2. A <script> tag requests the sheet as JSON with a responseHandler
      callback. When Google's script runs, it calls our callback directly.
   3. On success, window.projectData is replaced with live numbers and
      'projectData:ready' fires so charts.js / script.js refresh in place.
   4. On failure/timeout, the fallback simply stays — no broken charts.
   ========================================================================== */

(function () {
  'use strict';

  const SHEET_ID = '1cwK-kWtiEA22N1HIIofOt_vXOS7OfyvvNRZ-dqw8kRI';
  // From the sheet URL's #gid=1707044989 — identifies the exact tab even if
  // it gets renamed later.
  const SHEET_GID = '1707044989';
  const JSONP_TIMEOUT_MS = 9000;

  /* -------------------------------------------------------------------------
     Fallback snapshot — shown instantly, and kept if the live sheet can't
     be reached for any reason.
     ------------------------------------------------------------------------- */
  const FALLBACK = {
    statistics: { responses: 67, interviews: 0, sources: 26, countries: 4 },
    charts: {
      hiringFactors: {
        labels: ['Qualifications', 'Communication', 'Networking', 'Adaptability', 'Digital Skills', 'Problem-Solving', 'Work Experience', 'Technical Skills', 'Internships'],
        values: [74.6, 71.6, 31.3, 31.3, 28.4, 26.9, 26.9, 25.4, 19.4]
      },
      skillsGap: {
        labels: ['Professional Behaviour', 'Communication', 'Adaptability', 'Work Experience', 'Problem-Solving', 'Teamwork', 'Technical Skills', 'Digital Skills'],
        values: [55.2, 44.8, 40.3, 31.3, 29.9, 29.9, 17.9, 7.5]
      },
      academicVsPractical: {
        labels: ['Critical (5/5)', 'High (4/5)', 'Moderate (3/5)', 'Low (1-2/5)'],
        practical: [58.2, 26.9, 13.4, 1.5],
        academic: [29.9, 32.8, 34.3, 3.0]
      },
      aiDisruption: {
        labels: ['Transformational (5/5)', 'High Change (4/5)', 'Moderate (3/5)', 'Low (2/5)', 'Minimal (1/5)'],
        values: [25.4, 46.3, 22.4, 3.0, 3.0],
        colors: ['#3b82f6', '#0f172a', '#d97706', '#94a3b8', '#cbd5e1']
      },
      socialPressures: {
        labels: ['Family Expectations', 'Exam Mark Priority', 'Vocational Career Stigma'],
        highPressureValues: [61.2, 58.2, 46.3],
        moderateValues: [25.4, 35.8, 32.8]
      }
    },
    meta: { institution: 'SVKM JV Parekh International School', course: 'IGCSE GP (0457)', team: 'Team 11' },
    source: 'fallback'
  };

  window.projectData = FALLBACK;

  const HIRING_OPTIONS = ['Qualifications', 'Communication', 'Networking', 'Adaptability', 'Digital Skills', 'Problem-Solving', 'Work Experience', 'Technical Skills', 'Internships'];
  const SKILLS_OPTIONS = ['Communication', 'Teamwork', 'Problem-Solving', 'Technical Skills', 'Adaptability', 'Professional Behaviour', 'Work Experience', 'Digital Skills'];

  function canonicalize(raw, list) {
    const norm = String(raw || '').trim().toLowerCase().replace(/\s+/g, ' ').replace(/-/g, ' ');
    for (const label of list) {
      if (label.toLowerCase().replace(/-/g, ' ') === norm) return label;
    }
    return null;
  }

  function findHeader(headers, needle) {
    const n = needle.toLowerCase();
    return headers.findIndex((h) => h.toLowerCase().includes(n));
  }

  function pct(count, total) {
    return total ? Math.round((count / total) * 1000) / 10 : 0;
  }

  function ratingBucketCounts(values) {
    const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    let total = 0;
    values.forEach((v) => {
      const n = parseInt(v, 10);
      if (n >= 1 && n <= 5) { counts[n]++; total++; }
    });
    return { counts, total };
  }

  /* -------------------------------------------------------------------------
     Load a Google Sheet tab via JSONP. Resolves with { headers, records }
     where records is an array of { headerLabel: cellValue } objects — same
     shape a CSV parse would have produced, so the aggregation logic below
     doesn't care how the data arrived.
     ------------------------------------------------------------------------- */
  function loadSheetJSONP(sheetId, gid) {
    return new Promise((resolve, reject) => {
      const callbackName = '__gvizCallback_' + Date.now() + '_' + Math.floor(Math.random() * 1e6);
      let settled = false;

      const cleanup = () => {
        delete window[callbackName];
        if (script.parentNode) script.parentNode.removeChild(script);
        clearTimeout(timer);
      };

      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        cleanup();
        reject(new Error('Timed out waiting for the Google Sheet to respond'));
      }, JSONP_TIMEOUT_MS);

      window[callbackName] = function (response) {
        if (settled) return;
        settled = true;
        cleanup();
        try {
          if (!response || !response.table) throw new Error('Unexpected response shape from Google Sheets');
          const cols = response.table.cols || [];
          const headers = cols.map((c, i) => (c.label && c.label.trim()) || c.id || ('col' + i));
          const records = (response.table.rows || []).map((row) => {
            const obj = {};
            (row.c || []).forEach((cell, i) => {
              // Prefer the formatted value (f) when present — matches what a
              // human sees in the sheet; falls back to the raw value (v).
              obj[headers[i]] = cell ? (cell.f !== undefined && cell.f !== null ? cell.f : cell.v) : '';
              if (obj[headers[i]] === null || obj[headers[i]] === undefined) obj[headers[i]] = '';
            });
            return obj;
          });
          resolve({ headers, records });
        } catch (err) {
          reject(err);
        }
      };

      const url =
        'https://docs.google.com/spreadsheets/d/' + sheetId +
        '/gviz/tq?gid=' + gid +
        '&tqx=out:json;responseHandler:' + callbackName;

      const script = document.createElement('script');
      script.src = url;
      script.async = true;
      script.onerror = () => {
        if (settled) return;
        settled = true;
        cleanup();
        reject(new Error('Could not load the Google Sheet script (network/sharing issue)'));
      };
      document.head.appendChild(script);
    });
  }

  /* -------------------------------------------------------------------------
     Turn parsed rows into the shape charts.js expects. Same logic
     regardless of whether rows came from CSV or gviz JSON.
     ------------------------------------------------------------------------- */
  function computeFromRecords(headers, records) {
    const total = records.length;
    if (!total) throw new Error('Sheet has no response rows yet');

    const idx = {
      hiring: findHeader(headers, 'most important for obtaining a first job'),
      academic: findHeader(headers, 'important are academic qualifications'),
      practical: findHeader(headers, 'important is practical experience'),
      skillsLacking: findHeader(headers, 'most commonly lack when entering employment'),
      examEmphasis: findHeader(headers, 'too much emphasis on examination marks'),
      vocStigma: findHeader(headers, 'less prestigious than traditional academic'),
      familyInfluence: findHeader(headers, 'family expectations influence'),
      aiChange: findHeader(headers, 'ai change employment opportunities')
    };
    const col = {};
    Object.keys(idx).forEach((k) => { col[k] = idx[k] === -1 ? null : headers[idx[k]]; });

    // ---- Hiring factors (multi-select) ----
    const hiringCounts = {};
    HIRING_OPTIONS.forEach((o) => (hiringCounts[o] = 0));
    if (col.hiring) {
      records.forEach((r) => {
        String(r[col.hiring] || '').split(',').forEach((raw) => {
          const label = canonicalize(raw, HIRING_OPTIONS);
          if (label) hiringCounts[label]++;
        });
      });
    }
    const hiringEntries = HIRING_OPTIONS
      .map((label) => ({ label, value: pct(hiringCounts[label], total) }))
      .sort((a, b) => b.value - a.value);

    // ---- Skills gap (multi-select) ----
    const skillsCounts = {};
    SKILLS_OPTIONS.forEach((o) => (skillsCounts[o] = 0));
    if (col.skillsLacking) {
      records.forEach((r) => {
        String(r[col.skillsLacking] || '').split(',').forEach((raw) => {
          const label = canonicalize(raw, SKILLS_OPTIONS);
          if (label) skillsCounts[label]++;
        });
      });
    }
    const skillsEntries = SKILLS_OPTIONS
      .map((label) => ({ label, value: pct(skillsCounts[label], total) }))
      .sort((a, b) => b.value - a.value);

    // ---- Academic vs practical (1-5 rating -> 4 buckets) ----
    function bucketed(headerKey) {
      const raw = records.map((r) => r[headerKey]);
      const { counts, total: t } = ratingBucketCounts(raw);
      return [pct(counts[5], t), pct(counts[4], t), pct(counts[3], t), pct(counts[1] + counts[2], t)];
    }
    const academicVsPractical = {
      labels: ['Critical (5/5)', 'High (4/5)', 'Moderate (3/5)', 'Low (1-2/5)'],
      practical: col.practical ? bucketed(col.practical) : FALLBACK.charts.academicVsPractical.practical,
      academic: col.academic ? bucketed(col.academic) : FALLBACK.charts.academicVsPractical.academic
    };

    // ---- AI disruption outlook (1-5 rating) ----
    let aiDisruption = FALLBACK.charts.aiDisruption;
    if (col.aiChange) {
      const { counts, total: t } = ratingBucketCounts(records.map((r) => r[col.aiChange]));
      aiDisruption = {
        labels: ['Transformational (5/5)', 'High Change (4/5)', 'Moderate (3/5)', 'Low (2/5)', 'Minimal (1/5)'],
        values: [pct(counts[5], t), pct(counts[4], t), pct(counts[3], t), pct(counts[2], t), pct(counts[1], t)],
        colors: ['#3b82f6', '#0f172a', '#d97706', '#94a3b8', '#cbd5e1']
      };
    }

    // ---- Social/systemic pressures (three separate 1-5 ratings) ----
    function highModerate(headerKey) {
      if (!headerKey) return [0, 0];
      const { counts, total: t } = ratingBucketCounts(records.map((r) => r[headerKey]));
      return [pct(counts[4] + counts[5], t), pct(counts[3], t)];
    }
    const family = highModerate(col.familyInfluence);
    const exam = highModerate(col.examEmphasis);
    const voc = highModerate(col.vocStigma);
    const socialPressures = {
      labels: ['Family Expectations', 'Exam Mark Priority', 'Vocational Career Stigma'],
      highPressureValues: [family[0], exam[0], voc[0]],
      moderateValues: [family[1], exam[1], voc[1]]
    };

    return {
      statistics: {
        responses: total,
        interviews: FALLBACK.statistics.interviews,
        sources: FALLBACK.statistics.sources,
        countries: FALLBACK.statistics.countries
      },
      charts: {
        hiringFactors: { labels: hiringEntries.map((e) => e.label), values: hiringEntries.map((e) => e.value) },
        skillsGap: { labels: skillsEntries.map((e) => e.label), values: skillsEntries.map((e) => e.value) },
        academicVsPractical,
        aiDisruption,
        socialPressures
      },
      meta: FALLBACK.meta,
      source: 'live'
    };
  }

  async function loadLiveData() {
    try {
      const { headers, records } = await loadSheetJSONP(SHEET_ID, SHEET_GID);
      const live = computeFromRecords(headers, records);
      window.projectData = live;
      window.dispatchEvent(new CustomEvent('projectData:ready', { detail: { source: 'live', count: live.statistics.responses } }));
    } catch (err) {
      console.warn('[Beyond the Degree] Could not load live survey data, showing last saved snapshot instead:', err);
      window.dispatchEvent(new CustomEvent('projectData:ready', { detail: { source: 'fallback', error: String(err) } }));
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadLiveData);
  } else {
    loadLiveData();
  }
})();
