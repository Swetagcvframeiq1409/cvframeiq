/* culture-page.js — scroll reveal for cu-reveal elements */
(function () {
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  function showAll() {
    document.querySelectorAll('.cu-reveal').forEach(function (el) {
      el.classList.add('is-in');
    });
  }

  /* Show immediately if motion is reduced or IntersectionObserver unavailable */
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
  }, { threshold: 0.1 });

  document.querySelectorAll('.cu-reveal').forEach(function (el) {
    io.observe(el);
  });

  /* If user enables reduced motion after load, show everything */
  reduced.addEventListener('change', function () {
    if (reduced.matches) showAll();
  });
}());
