/* smartcity-page.js — Smart City sector page interactions. Prefix: sc- */
(() => {
  'use strict';

  /* ── Service data ── */
  const SERVICES = [
    {
      key: 'traffic',
      name: 'Traffic',
      alert: 'Queue building at a junction',
      checks: 'Vehicle count and queue length.',
      sentTo: 'Traffic control room'
    },
    {
      key: 'parking',
      name: 'Parking',
      alert: 'Vehicle in a no-parking zone',
      checks: 'Occupied bays and marked no-parking areas.',
      sentTo: 'Parking enforcement team'
    },
    {
      key: 'roads',
      name: 'Roads',
      alert: 'Waterlogging on a road',
      checks: 'Potholes and standing water.',
      sentTo: 'Ward road maintenance'
    },
    {
      key: 'cleanliness',
      name: 'Cleanliness',
      alert: 'Bin overflowing',
      checks: 'Bin fill level and dumped waste.',
      sentTo: 'Sanitation supervisor'
    },
    {
      key: 'crowds',
      name: 'Crowds',
      alert: 'Area filling up',
      checks: 'Number of people in a marked space.',
      sentTo: 'Public safety desk'
    }
  ];

  /* ── Service tab widget ── */
  const svcButtons  = document.querySelectorAll('.sc-svc-btn');
  const mainImg     = document.getElementById('sc-main-img');
  const mainTag     = document.getElementById('sc-main-tag');
  const alertTitle  = document.getElementById('sc-alert-title');
  const alertChecks = document.getElementById('sc-alert-checks');
  const alertSentTo = document.getElementById('sc-alert-sentto');

  function selectService(key) {
    const svc = SERVICES.find(s => s.key === key);
    if (!svc) return;

    svcButtons.forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.dataset.svc === key));
    });

    if (mainImg)     mainImg.alt      = 'Camera view for ' + svc.name + ' service';
    if (mainTag)     mainTag.textContent  = svc.name;
    if (alertTitle)  alertTitle.textContent  = svc.alert;
    if (alertChecks) alertChecks.textContent = svc.checks;
    if (alertSentTo) alertSentTo.textContent = svc.sentTo;
  }

  svcButtons.forEach(btn => {
    btn.addEventListener('click', () => selectService(btn.dataset.svc));
  });

  selectService('traffic');

  /* ── Accordion ── */
  document.querySelectorAll('.sc-acc-item').forEach(item => {
    const btn   = item.querySelector('.sc-acc-q');
    const panel = item.querySelector('.sc-acc-a');
    if (!btn || !panel) return;
    btn.addEventListener('click', () => {
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!expanded));
      panel.hidden = expanded;
    });
  });

  /* ── Quote form ── */
  const form = document.getElementById('sc-form');
  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const nameEl     = document.getElementById('sc-f-name');
      const orgEl      = document.getElementById('sc-f-org');
      const phoneEl    = document.getElementById('sc-f-phone');
      const emailEl    = document.getElementById('sc-f-email');
      const locationEl = document.getElementById('sc-f-location');
      const errName    = document.getElementById('sc-err-name');
      const errContact = document.getElementById('sc-err-contact');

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
        orgEl      && orgEl.value.trim()      ? 'Organisation: ' + orgEl.value.trim()      : '',
        phone ? 'Phone: ' + phone : '',
        email ? 'Email: ' + email : '',
        locationEl && locationEl.value.trim() ? '\nLocation and services needed:\n' + locationEl.value.trim() : ''
      ].filter(Boolean).join('\n');

      window.location.href =
        'mailto:official@cvframeiq.com?subject=' +
        encodeURIComponent('Smart City pilot enquiry') +
        '&body=' +
        encodeURIComponent(lines);
    });
  }
})();
