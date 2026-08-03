/* ==========================================================================
   Beyond the Degree — Advanced Chart Renderer (js/charts.js)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', function () {
  if (!window.projectData || !window.projectData.charts) return;

  const data = window.projectData.charts;
  const fontFamily = 'Inter, -apple-system, BlinkMacSystemFont, sans-serif';

  // Global Chart.js Font Defaults
  Chart.defaults.font.family = fontFamily;
  Chart.defaults.color = '#475569';

  /* -------------------------------------------------------------------------
     1. HORIZONTAL BAR CHART: Top Hiring Factors
     ------------------------------------------------------------------------- */
  const el1 = document.getElementById('hiringFactorsChart');
  if (el1 && data.hiringFactors) {
    new Chart(el1.getContext('2d'), {
      type: 'bar',
      data: {
        labels: data.hiringFactors.labels,
        datasets: [{
          label: '% of Employers/Public Selecting',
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
          x: { beginAtZero: true, max: 100, ticks: { callback: v => v + '%' } },
          y: { grid: { display: false } }
        }
      }
    });
  }

  /* -------------------------------------------------------------------------
     2. RADAR CHART: Workplace Readiness Gap (Skills Lacking)
     ------------------------------------------------------------------------- */
  const el2 = document.getElementById('skillsGapChart');
  if (el2 && data.skillsGap) {
    new Chart(el2.getContext('2d'), {
      type: 'radar',
      data: {
        labels: data.skillsGap.labels,
        datasets: [{
          label: '% Reporting Skill Deficit',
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
        plugins: {
          legend: { display: false }
        },
        scales: {
          r: {
            angleLines: { color: '#e2e8f0' },
            grid: { color: '#e2e8f0' },
            pointLabels: { font: { size: 11, weight: '600' }, color: '#0f172a' },
            suggestedMin: 0,
            suggestedMax: 70,
            ticks: { callback: v => v + '%', stepSize: 20 }
          }
        }
      }
    });
  }

  /* -------------------------------------------------------------------------
     3. GROUPED BAR CHART: Practical vs Academic
     ------------------------------------------------------------------------- */
  const el3 = document.getElementById('academicVsPracticalChart');
  if (el3 && data.academicVsPractical) {
    new Chart(el3.getContext('2d'), {
      type: 'bar',
      data: {
        labels: data.academicVsPractical.labels,
        datasets: [
          {
            label: 'Practical Experience Rating',
            data: data.academicVsPractical.practical,
            backgroundColor: '#0f172a',
            borderRadius: 4
          },
          {
            label: 'Academic Qualification Rating',
            data: data.academicVsPractical.academic,
            backgroundColor: '#3b82f6',
            borderRadius: 4
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom', labels: { padding: 16 } }
        },
        scales: {
          y: { beginAtZero: true, max: 80, ticks: { callback: v => v + '%' } },
          x: { grid: { display: false } }
        }
      }
    });
  }

  /* -------------------------------------------------------------------------
     4. DOUGHNUT CHART: AI Employment Impact
     ------------------------------------------------------------------------- */
  const el4 = document.getElementById('aiDisruptionChart');
  if (el4 && data.aiDisruption) {
    new Chart(el4.getContext('2d'), {
      type: 'doughnut',
      data: {
        labels: data.aiDisruption.labels,
        datasets: [{
          data: data.aiDisruption.values,
          backgroundColor: data.aiDisruption.colors,
          borderWidth: 3,
          borderColor: '#ffffff'
        }]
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
  }

  /* -------------------------------------------------------------------------
     5. STACKED BAR CHART: Social & Systemic Pressures
     ------------------------------------------------------------------------- */
  const el5 = document.getElementById('socialPressuresChart');
  if (el5 && data.socialPressures) {
    new Chart(el5.getContext('2d'), {
      type: 'bar',
      data: {
        labels: data.socialPressures.labels,
        datasets: [
          {
            label: 'High Impact / Strongly Agree (Rating 4–5)',
            data: data.socialPressures.highPressureValues,
            backgroundColor: '#d97706',
            borderRadius: 4
          },
          {
            label: 'Moderate Impact (Rating 3)',
            data: data.socialPressures.moderateValues,
            backgroundColor: '#94a3b8',
            borderRadius: 4
          }
        ]
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom', labels: { padding: 14 } }
        },
        scales: {
          x: { stacked: true, max: 100, ticks: { callback: v => v + '%' } },
          y: { stacked: true, grid: { display: false } }
        }
      }
    });
  }
});