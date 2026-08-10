/* ==========================================================================
   Beyond the Degree — Chart Renderer (js/charts.js)
   --------------------------------------------------------------------------
   Renders instantly with whatever window.projectData currently holds (the
   fallback snapshot), then listens for 'projectData:ready' (fired by
   js/data.js once the live Google Sheet has loaded) and updates the same
   chart instances IN PLACE — no page reload.

   Every chart also gets a small caption under it ("Live sheet data · just
   synced" / "Fallback snapshot") and, when a chart's numbers actually
   change from a live sync, a brief green flash ring around it — so a
   refresh is something you can see happen, not just trust happened.
   ========================================================================== */

(function () {
  'use strict';

  const fontFamily = 'Inter, -apple-system, BlinkMacSystemFont, sans-serif';
  const instances = {}; // canvasId -> Chart instance

  function setDefaults() {
    Chart.defaults.font.family = fontFamily;
    Chart.defaults.color = '#475569';
  }

  /* ---------- Visible feedback helpers ---------- */
  function ensureCaption(wrapEl) {
    let cap = wrapEl.nextElementSibling;
    if (!cap || !cap.classList.contains('chart-live-caption')) {
      cap = document.createElement('p');
      cap.className = 'chart-live-caption';
      wrapEl.insertAdjacentElement('afterend', cap);
    }
    return cap;
  }

  function markChart(canvasId, isLive, didValuesChange) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const wrap = canvas.closest('.chart-canvas-wrap') || canvas.parentElement;
    if (!wrap) return;

    const cap = ensureCaption(wrap);
    cap.classList.toggle('is-live', !!isLive);
    cap.textContent = isLive
      ? 'Live sheet data · synced ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      : 'Fallback snapshot — connecting to live sheet…';

    if (isLive && didValuesChange) {
      wrap.classList.remove('chart-flash');
      // force reflow so the animation can re-trigger on repeated updates
      void wrap.offsetWidth;
      wrap.classList.add('chart-flash');
      setTimeout(() => wrap.classList.remove('chart-flash'), 950);
    }
  }

  function arraysDiffer(a, b) {
    if (!a || !b || a.length !== b.length) return true;
    for (let i = 0; i < a.length; i++) {
      if (String(a[i]) !== String(b[i])) return true;
    }
    return false;
  }

  /* ---------- Create-or-update a chart, reporting whether values changed ---------- */
  function upsertChart(id, config) {
    const el = document.getElementById(id);
    if (!el) return { rendered: false, changed: false };

    const existing = instances[id];
    if (!existing) {
      instances[id] = new Chart(el.getContext('2d'), config);
      return { rendered: true, changed: true }; // first paint always counts as "new"
    }

    let changed = arraysDiffer(existing.data.labels, config.data.labels);
    existing.data.labels = config.data.labels;

    existing.data.datasets.forEach((ds, i) => {
      const incoming = config.data.datasets[i];
      if (!incoming) return;
      if (arraysDiffer(ds.data, incoming.data)) changed = true;
      Object.assign(ds, incoming);
    });

    existing.update();
    return { rendered: true, changed };
  }

  function renderAll(detail) {
    if (!window.projectData || !window.projectData.charts) return;
    const data = window.projectData.charts;
    const isLive = !!(detail && detail.source === 'live');
    setDefaults();

    // 1. Horizontal bar: Top hiring factors
    if (data.hiringFactors) {
      const r = upsertChart('hiringFactorsChart', {
        type: 'bar',
        data: {
          labels: data.hiringFactors.labels,
          datasets: [{
            label: '% of respondents selecting',
            data: data.hiringFactors.values,
            backgroundColor: '#0f172a',
            borderRadius: 6,
            barThickness: 18
          }]
        },
        options: {
          indexAxis: 'y',
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: { callbacks: { label: (ctx) => `${ctx.raw}% selected` } }
          },
          scales: {
            x: { beginAtZero: true, max: 100, ticks: { callback: (v) => v + '%' } },
            y: { grid: { display: false } }
          }
        }
      });
      if (r.rendered) markChart('hiringFactorsChart', isLive, r.changed);
    }

    // 2. Radar: Skills gap
    if (data.skillsGap) {
      const r = upsertChart('skillsGapChart', {
        type: 'radar',
        data: {
          labels: data.skillsGap.labels,
          datasets: [{
            label: '% reporting skill deficit',
            data: data.skillsGap.values,
            backgroundColor: 'rgba(59, 130, 246, 0.25)',
            borderColor: '#3b82f6',
            pointBackgroundColor: '#0f172a',
            pointBorderColor: '#fff',
            pointHoverBackgroundColor: '#fff',
            pointHoverBorderColor: '#0f172a',
            borderWidth: 2,
            pointRadius: 4
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            r: {
              angleLines: { color: '#e2e8f0' },
              grid: { color: '#e2e8f0' },
              pointLabels: { font: { size: 11, weight: '600' }, color: '#0f172a' },
              suggestedMin: 0,
              suggestedMax: 70,
              ticks: { callback: (v) => v + '%', stepSize: 20 }
            }
          }
        }
      });
      if (r.rendered) markChart('skillsGapChart', isLive, r.changed);
    }

    // 3. Grouped bar: Practical vs academic
    if (data.academicVsPractical) {
      const r = upsertChart('academicVsPracticalChart', {
        type: 'bar',
        data: {
          labels: data.academicVsPractical.labels,
          datasets: [
            { label: 'Practical Experience Rating', data: data.academicVsPractical.practical, backgroundColor: '#0f172a', borderRadius: 4 },
            { label: 'Academic Qualification Rating', data: data.academicVsPractical.academic, backgroundColor: '#3b82f6', borderRadius: 4 }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { position: 'bottom', labels: { padding: 16 } } },
          scales: {
            y: { beginAtZero: true, max: 80, ticks: { callback: (v) => v + '%' } },
            x: { grid: { display: false } }
          }
        }
      });
      if (r.rendered) markChart('academicVsPracticalChart', isLive, r.changed);
    }

    // 4. Doughnut: AI disruption outlook
    if (data.aiDisruption) {
      const r = upsertChart('aiDisruptionChart', {
        type: 'doughnut',
        data: {
          labels: data.aiDisruption.labels,
          datasets: [{ data: data.aiDisruption.values, backgroundColor: data.aiDisruption.colors, borderWidth: 3, borderColor: '#ffffff' }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '68%',
          plugins: {
            legend: { position: 'bottom', labels: { padding: 14 } },
            tooltip: { callbacks: { label: (ctx) => `${ctx.label}: ${ctx.raw}%` } }
          }
        }
      });
      if (r.rendered) markChart('aiDisruptionChart', isLive, r.changed);
    }

    // 5. Stacked bar: Social/systemic pressures
    if (data.socialPressures) {
      const r = upsertChart('socialPressuresChart', {
        type: 'bar',
        data: {
          labels: data.socialPressures.labels,
          datasets: [
            { label: 'High Impact / Strongly Agree (Rating 4–5)', data: data.socialPressures.highPressureValues, backgroundColor: '#d97706', borderRadius: 4 },
            { label: 'Moderate Impact (Rating 3)', data: data.socialPressures.moderateValues, backgroundColor: '#94a3b8', borderRadius: 4 }
          ]
        },
        options: {
          indexAxis: 'y',
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { position: 'bottom', labels: { padding: 14 } } },
          scales: {
            x: { stacked: true, max: 100, ticks: { callback: (v) => v + '%' } },
            y: { stacked: true, grid: { display: false } }
          }
        }
      });
      if (r.rendered) markChart('socialPressuresChart', isLive, r.changed);
    }
  }

  document.addEventListener('DOMContentLoaded', () => renderAll({ source: 'fallback' }));
  window.addEventListener('projectData:ready', (e) => renderAll(e.detail));
})();
