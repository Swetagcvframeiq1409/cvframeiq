(() => {
  'use strict';

  /* -- Zone rules toggle -- */
  const toggles = document.querySelectorAll('.ppe-toggle');
  const zoneLive = document.getElementById('ppe-zone-live');

  function updateZoneLive() {
    const on = [...toggles]
      .filter(b => b.getAttribute('aria-pressed') === 'true')
      .map(b => b.dataset.item);
    if (!zoneLive) return;
    if (on.length === 0) {
      zoneLive.textContent = 'Choose at least one item for this zone.';
    } else {
      zoneLive.innerHTML =
        'This zone requires: ' +
        on.map(i => '<strong>' + i + '</strong>').join(', ') + '.';
    }
  }

  toggles.forEach(btn => {
    btn.addEventListener('click', () => {
      const pressed = btn.getAttribute('aria-pressed') === 'true';
      btn.setAttribute('aria-pressed', String(!pressed));
      btn.classList.toggle('is-on', !pressed);
      updateZoneLive();
    });
  });

  updateZoneLive();

  /* -- Estimator sliders -- */
  const sliders = [
    { id: 'ppe-s-hours', valId: 'ppe-s-hours-val', fmt: function(v) { return v; } },
    { id: 'ppe-s-rate',  valId: 'ppe-s-rate-val',  fmt: function(v) { return v; } },
    { id: 'ppe-s-days',  valId: 'ppe-s-days-val',  fmt: function(v) { return v; } },
    { id: 'ppe-s-share', valId: 'ppe-s-share-val', fmt: function(v) { return v + '%'; } }
  ];

  const costEl  = document.getElementById('ppe-est-cost');
  const hoursEl = document.getElementById('ppe-est-hours');

  function getVal(id) {
    const el = document.getElementById(id);
    return el ? Number(el.value) : 0;
  }

  function fmtINR(n) {
    return '\u20B9' + n.toLocaleString('en-IN');
  }

  function calcEstimate() {
    const h = getVal('ppe-s-hours');
    const r = getVal('ppe-s-rate');
    const d = getVal('ppe-s-days');
    const s = getVal('ppe-s-share') / 100;
    const cost  = h * r * d;
    const freed = Math.round(h * d * s);
    if (costEl)  costEl.textContent  = fmtINR(cost);
    if (hoursEl) hoursEl.textContent = freed.toLocaleString('en-IN');
  }

  sliders.forEach(function(cfg) {
    const input = document.getElementById(cfg.id);
    const valEl = document.getElementById(cfg.valId);
    if (!input || !valEl) return;
    function sync() {
      valEl.textContent = cfg.fmt(input.value);
      input.setAttribute('aria-valuenow', input.value);
      calcEstimate();
    }
    input.addEventListener('input', sync);
    sync();
  });

  /* -- Accordion -- */
  const accItems = document.querySelectorAll('.ppe-acc-item');

  accItems.forEach(function(item) {
    const btn   = item.querySelector('.ppe-acc-q');
    const panel = item.querySelector('.ppe-acc-a');
    if (!btn || !panel) return;

    btn.addEventListener('click', function() {
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!expanded));
      panel.hidden = expanded;
    });
  });

  /* -- Quote form -> mailto -- */
  const form = document.getElementById('ppe-form');
  if (form) {
    form.addEventListener('submit', function(e) {
      e.preventDefault();

      const nameEl    = document.getElementById('ppe-f-name');
      const phoneEl   = document.getElementById('ppe-f-phone');
      const emailEl   = document.getElementById('ppe-f-email');
      const companyEl = document.getElementById('ppe-f-company');
      const checkEl   = document.getElementById('ppe-f-check');
      const errName    = document.getElementById('ppe-err-name');
      const errContact = document.getElementById('ppe-err-contact');

      var valid = true;

      if (errName)    errName.textContent    = '';
      if (errContact) errContact.textContent = '';

      if (!nameEl.value.trim()) {
        if (errName) errName.textContent = 'Please enter your name.';
        nameEl.focus();
        valid = false;
      }

      const hasPhone = phoneEl && phoneEl.value.trim();
      const hasEmail = emailEl && emailEl.value.trim();
      if (!hasPhone && !hasEmail) {
        if (errContact) errContact.textContent = 'Please enter a phone number or email address.';
        if (valid) { (phoneEl || emailEl).focus(); }
        valid = false;
      }

      if (!valid) return;

      const name    = nameEl.value.trim();
      const company = companyEl ? companyEl.value.trim() : '';
      const phone   = phoneEl   ? phoneEl.value.trim()   : '';
      const email   = emailEl   ? emailEl.value.trim()   : '';
      const check   = checkEl   ? checkEl.value.trim()   : '';

      const lines = [
        'Name: ' + name,
        company ? 'Company: ' + company : '',
        phone   ? 'Phone: '   + phone   : '',
        email   ? 'Email: '   + email   : '',
        check   ? '\nWhat to check:\n' + check : ''
      ].filter(Boolean).join('\n');

      const subject = encodeURIComponent('PPE Safety enquiry');
      const body    = encodeURIComponent(lines);
      window.location.href =
        'mailto:official@cvframeiq.com?subject=' + subject + '&body=' + body;
    });
  }

})();
