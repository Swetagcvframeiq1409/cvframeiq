/* team-page.js — reveal script for tm2-reveal elements */
(function () {
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  function showAll() {
    document.querySelectorAll('.tm2-reveal').forEach(function (el) {
      el.classList.add('is-in');
    });
  }

  if (reduced.matches || !('IntersectionObserver' in window)) {
    showAll();
    return;
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.tm2-reveal').forEach(function (el) {
    io.observe(el);
  });

  reduced.addEventListener('change', function () {
    if (reduced.matches) showAll();
  });
}());
