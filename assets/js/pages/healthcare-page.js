/* healthcare-page.js — Healthcare sector page interactions. Prefix: hc- */
(() => {
  'use strict';

  /* ── Alert data ── */
  const ALERTS = [
    {
      key: 'fall',
      name: 'Possible fall',
      place: 'Ward corridor',
      dot: '#FB7185',
      checks: 'A person on the floor in a marked area.',
      told: 'The nurse on duty.',
      notDo: 'It does not assess injury.'
    },
    {
      key: 'zone',
      name: 'Patient leaving a zone',
      place: 'Ward exit',
      dot: '#FBBF24',
      checks: 'Movement past a line you set.',
      told: 'Ward staff and security.',
      notDo: 'It does not restrain or lock doors.'
    },
    {
      key: 'restricted',
      name: 'Restricted entry',
      place: 'Pharmacy door',
      dot: '#A78BFA',
      checks: 'Entry outside allowed hours.',
      told: 'The pharmacy in-charge.',
      notDo: 'It does not identify who entered.'
    },
    {
      key: 'mask',
      name: 'Missing mask or gown',
      place: 'ICU entrance',
      dot: '#34D399',
      checks: 'Required gear at the entry point.',
      told: 'The infection control lead.',
      notDo: 'It does not check hand washing.'
    },
    {
      key: 'queue',
      name: 'Queue building',
      place: 'OPD waiting area',
      dot: '#60A5FA',
      checks: 'Number of people waiting.',
      told: 'The front desk manager.',
      notDo: 'It does not book or change appointments.'
    }
  ];

  /* ── Alert widget ── */
  const alertButtons = document.querySelectorAll('.hc-alert-btn');
  const frameImg     = document.getElementById('hc-frame-img');
  const frameTag     = document.getElementById('hc-frame-tag');
  const infoChecks   = document.getElementById('hc-info-checks');
  const infoTold     = document.getElementById('hc-info-told');
  const infoNotDo    = document.getElementById('hc-info-notdo');

  function selectAlert(key) {
    const alert = ALERTS.find(a => a.key === key);
    if (!alert) return;

    alertButtons.forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.dataset.alert === key));
    });

    if (frameImg)    frameImg.alt           = 'Camera view for ' + alert.name;
    if (frameTag)    frameTag.textContent   = 'Example: ' + alert.name;
    if (infoChecks)  infoChecks.textContent = alert.checks;
    if (infoTold)    infoTold.textContent   = alert.told;
    if (infoNotDo)   infoNotDo.textContent  = alert.notDo;
  }

  alertButtons.forEach(btn => {
    btn.addEventListener('click', () => selectAlert(btn.dataset.alert));
  });

  selectAlert('fall');

  /* ── Accordion ── */
  document.querySelectorAll('.hc-acc-item').forEach(item => {
    const btn   = item.querySelector('.hc-acc-q');
    const panel = item.querySelector('.hc-acc-a');
    if (!btn || !panel) return;
    btn.addEventListener('click', () => {
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!expanded));
      panel.hidden = expanded;
    });
  });

  /* ── Quote form ── */
  const form = document.getElementById('hc-form');
  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const nameEl    = document.getElementById('hc-f-name');
      const hospitalEl= document.getElementById('hc-f-hospital');
      const phoneEl   = document.getElementById('hc-f-phone');
      const emailEl   = document.getElementById('hc-f-email');
      const areasEl   = document.getElementById('hc-f-areas');
      const errName   = document.getElementById('hc-err-name');
      const errContact= document.getElementById('hc-err-contact');

      if (errName)    errName.textContent    = '';
      if (errContact) errContact.textContent = '';

      let valid = true;
      if (!nameEl.value.trim()) {
        if (errName) errName.textContent = 'Please enter your name.';
        nameEl.focus();
        valid = false;
      }
      const phone = phoneEl ? phoneEl.value.trim() : '';
      const email = emailEl ? emailEl.value.trim() : '';
      if (!phone && !email) {
        if (errContact) errContact.textContent = 'Please enter a phone number or email address.';
        if (valid && phoneEl) phoneEl.focus();
        valid = false;
      }
      if (!valid) return;

      const lines = [
        'Name: ' + nameEl.value.trim(),
        hospitalEl && hospitalEl.value.trim() ? 'Hospital or clinic: ' + hospitalEl.value.trim() : '',
        phone ? 'Phone: ' + phone : '',
        email ? 'Email: ' + email : '',
        areasEl && areasEl.value.trim() ? '\nAreas and problems to check:\n' + areasEl.value.trim() : ''
      ].filter(Boolean).join('\n');

      window.location.href =
        'mailto:official@cvframeiq.com?subject=' +
        encodeURIComponent('Healthcare ward pilot enquiry') +
        '&body=' +
        encodeURIComponent(lines);
    });
  }
})();
