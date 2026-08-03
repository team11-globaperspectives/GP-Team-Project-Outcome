/* ==========================================================================
   Beyond the Degree — script.js
   Handles: mobile nav toggle, active-link highlight, scroll reveal,
            chart animations (bars + donuts), and populates statistics from data.js.
   ========================================================================== */

(function () {
  'use strict';

  /* ---------- Mobile navigation toggle ---------- */
  const toggle = document.querySelector('[data-nav-toggle]');
  const menu = document.querySelector('[data-nav-menu]');
  if (toggle && menu) {
    toggle.addEventListener('click', () => {
      const open = menu.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    // close when a link is clicked (mobile)
    menu.querySelectorAll('a').forEach((a) =>
      a.addEventListener('click', () => menu.classList.remove('is-open'))
    );
  }

  /* ---------- Active-link highlighting ---------- */
  const path = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  document.querySelectorAll('.nav__link').forEach((link) => {
    const href = (link.getAttribute('href') || '').toLowerCase();
    if (href === path || (path === '' && href === 'index.html')) {
      link.classList.add('is-active');
      link.setAttribute('aria-current', 'page');
    }
  });

  /* ---------- Reveal-on-scroll ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------- Bar chart animation (CSS charts) ---------- */
  const barFills = document.querySelectorAll('.bar-fill[data-value]');
  if (barFills.length && 'IntersectionObserver' in window) {
    const barObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target;
            const v = Math.max(0, Math.min(100, parseFloat(el.dataset.value) || 0));
            requestAnimationFrame(() => (el.style.width = v + '%'));
            barObs.unobserve(el);
          }
        });
      },
      { threshold: 0.3 }
    );
    barFills.forEach((el) => barObs.observe(el));
  } else {
    barFills.forEach((el) => (el.style.width = (el.dataset.value || 0) + '%'));
  }

  /* ---------- Donut chart animation (SVG charts) ---------- */
  const donutArcs = document.querySelectorAll('.donut circle.arc');
  donutArcs.forEach((arc) => {
    const r = parseFloat(arc.getAttribute('r'));
    if (!isNaN(r) && r > 0) {
      const c = 2 * Math.PI * r;
      arc.setAttribute('stroke-dasharray', c.toFixed(2));
      arc.setAttribute('stroke-dashoffset', c.toFixed(2));
    }
  });
  if (donutArcs.length && 'IntersectionObserver' in window) {
    const donutObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const arc = entry.target;
            const r = parseFloat(arc.getAttribute('r'));
            if (!isNaN(r) && r > 0) {
              const c = 2 * Math.PI * r;
              const pct = Math.max(0, Math.min(100, parseFloat(arc.dataset.value) || 0));
              const offset = c * (1 - pct / 100);
              requestAnimationFrame(() => arc.setAttribute('stroke-dashoffset', offset.toFixed(2)));
            }
            donutObs.unobserve(arc);
          }
        });
      },
      { threshold: 0.35 }
    );
    donutArcs.forEach((arc) => donutObs.observe(arc));
  }

  /* ---------- Populate Statistic Cards from data.js ---------- */
  function populateStatistics() {
    if (!window.projectData || !window.projectData.statistics) return;

    const stats = window.projectData.statistics;
    const statElements = document.querySelectorAll('[data-stat]');

    statElements.forEach((element) => {
      const statKey = element.getAttribute('data-stat');
      if (stats[statKey] !== undefined) {
        element.textContent = stats[statKey];
      }
    });
  }

  /* ---------- Current year in footer ---------- */
  const y = document.querySelector('[data-year]');
  if (y) y.textContent = String(new Date().getFullYear());

  /* ---------- DOM Ready Initialization ---------- */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', populateStatistics);
  } else {
    populateStatistics();
  }

})();