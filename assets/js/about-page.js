/* about-page.js — ab2-reveal fade-in, once, respects prefers-reduced-motion */
(() => {
  'use strict';

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  const init = () => {
    const targets = Array.from(document.querySelectorAll('.ab2-reveal'));
    if (!targets.length) return;

    if (reduced.matches || !('IntersectionObserver' in window)) {
      targets.forEach(el => el.classList.add('is-in'));
      return;
    }

    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -4% 0px' });

    targets.forEach(el => io.observe(el));

    window.addEventListener('pagehide', () => io.disconnect(), { once: true });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  reduced.addEventListener('change', () => {
    if (reduced.matches) {
      document.querySelectorAll('.ab2-reveal').forEach(el => el.classList.add('is-in'));
    }
  });
})();
