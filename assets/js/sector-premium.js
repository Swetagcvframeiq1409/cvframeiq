/* sector-premium.js — manufacturing page interactions */
(function () {
  'use strict';

  /* ── Accessible tab widget ──
     Uses the HTML `hidden` attribute (not aria-hidden) so the browser's
     built-in [hidden]{display:none} hides panels. No CSS display rule can
     accidentally override it. Panel 0 has no `hidden` in HTML so it shows
     on load even without JS. */
  function initTabs() {
    const tabList = document.querySelector('[role="tablist"]');
    if (!tabList) return;

    const tabs = Array.from(tabList.querySelectorAll('[role="tab"]'));
    const panels = tabs.map(function (tab) {
      return document.getElementById(tab.getAttribute('aria-controls'));
    });

    function selectTab(index) {
      tabs.forEach(function (tab, i) {
        var selected = i === index;
        tab.setAttribute('aria-selected', String(selected));
        tab.tabIndex = selected ? 0 : -1;
      });
      panels.forEach(function (panel, i) {
        if (!panel) return;
        if (i === index) {
          panel.removeAttribute('hidden');
        } else {
          panel.setAttribute('hidden', '');
        }
      });
    }

    tabs.forEach(function (tab, index) {
      tab.addEventListener('click', function () {
        selectTab(index);
        tab.focus();
      });

      tab.addEventListener('keydown', function (e) {
        var next = index;
        if (e.key === 'ArrowRight') next = (index + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = tabs.length - 1;
        else return;
        e.preventDefault();
        selectTab(next);
        tabs[next].focus();
      });
    });

    /* Sync initial state: panel 0 is already visible in HTML.
       Ensure panels 1-3 carry hidden and aria-selected is correct. */
    selectTab(0);
  }

  /* ── Anchor scroll offset for fixed header ── */
  function initAnchorOffset() {
    var HEADER_H = 80;
    document.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        var id = link.getAttribute('href').slice(1);
        var target = document.getElementById(id);
        if (!target) return;
        e.preventDefault();
        var top = target.getBoundingClientRect().top + window.scrollY - HEADER_H;
        window.scrollTo({ top: top, behavior: 'smooth' });
        target.focus({ preventScroll: true });
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initTabs();
    initAnchorOffset();
  });
}());
