/* careers-page.js — Join Us page behaviour */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ── Smooth scroll for all #anchor links ── */
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    var id = link.getAttribute('href');
    var target = document.querySelector(id);
    if (!target) return;

    link.addEventListener('click', function (e) {
      e.preventDefault();
      target.scrollIntoView({
        behavior: reduced.matches ? 'auto' : 'smooth',
        block: 'start'
      });
      /* Move focus to the section heading for accessibility */
      var heading = target.querySelector('h1, h2, h3');
      if (heading) {
        heading.setAttribute('tabindex', '-1');
        heading.focus({ preventScroll: true });
      }
    });
  });

  /* ── Apply buttons: fill Role field then scroll to form ── */
  document.querySelectorAll('[data-role]').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      var roleInput = document.getElementById('cr-ro');
      var applySection = document.getElementById('apply');

      if (roleInput) {
        roleInput.value = btn.getAttribute('data-role');
      }

      if (applySection) {
        applySection.scrollIntoView({
          behavior: reduced.matches ? 'auto' : 'smooth',
          block: 'start'
        });
      }

      if (roleInput) {
        roleInput.focus({ preventScroll: true });
      }
    });
  });

  /* ── Form: validate and open mailto draft ── */
  var submitBtn = document.getElementById('cr-submit');
  if (!submitBtn) return;

  /* Field references */
  var fName    = document.getElementById('cr-n');
  var fEmail   = document.getElementById('cr-e');
  var fPhone   = document.getElementById('cr-ph');
  var fRole    = document.getElementById('cr-ro');
  var fLinkedin = document.getElementById('cr-li');
  var fMessage = document.getElementById('cr-m');
  var fConsent = document.getElementById('cr-consent');

  function isValidEmail(v) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
  }

  function validate() {
    var errors = [];

    if (!fName.value.trim()) {
      errors.push('Name is required.');
      fName.focus();
    } else if (!isValidEmail(fEmail.value)) {
      errors.push('A valid email address is required.');
      fEmail.focus();
    } else if (!fRole.value.trim()) {
      errors.push('Role is required.');
      fRole.focus();
    } else if (!fConsent.checked) {
      errors.push('Please agree to be contacted and confirm you have read the Privacy Policy.');
      fConsent.focus();
    }

    return errors;
  }

  submitBtn.addEventListener('click', function () {
    var errors = validate();
    if (errors.length) {
      /* Native browser alert keeps things simple and accessible */
      alert(errors[0]);
      return;
    }

    /* Build mailto body with all filled fields */
    var lines = [
      'Name: ' + fName.value.trim(),
      'Email: ' + fEmail.value.trim()
    ];

    if (fPhone.value.trim()) {
      lines.push('Phone: ' + fPhone.value.trim());
    }

    lines.push('Role: ' + fRole.value.trim());

    if (fLinkedin.value.trim()) {
      lines.push('LinkedIn: ' + fLinkedin.value.trim());
    }

    if (fMessage.value.trim()) {
      lines.push('');
      lines.push('Message: ' + fMessage.value.trim());
    }

    lines.push('');
    lines.push('Please attach your CV before sending.');

    var subject = 'Careers enquiry — ' + fRole.value.trim();
    var mailto = 'mailto:official@cvframeiq.com'
      + '?subject=' + encodeURIComponent(subject)
      + '&body=' + encodeURIComponent(lines.join('\n'));

    window.location.href = mailto;
  });

}());
