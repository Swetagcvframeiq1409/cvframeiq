/* security-page.js — Security & Surveillance sector page. Prefix: se- */
(() => {
  'use strict';

  /* ── Timeline data ── */
  const EVENTS = [
    {
      key: 'gate',
      time: '21:10',
      name: 'Vehicle at gate',
      camera: 'Main gate',
      colour: '#60A5FA',
      rule: 'A vehicle waiting at the gate after closing.',
      alertTo: 'The gate guard.',
      nextStep: 'Check the vehicle and log it.'
    },
    {
      key: 'line',
      time: '23:42',
      name: 'Line crossing',
      camera: 'Boundary wall',
      colour: '#FB7185',
      rule: 'Movement across the line on the wall.',
      alertTo: 'Guard room and site manager.',
      nextStep: 'Look at the view, then send a guard.'
    },
    {
      key: 'zone',
      time: '01:15',
      name: 'Restricted zone',
      camera: 'Store room',
      colour: '#FBBF24',
      rule: 'A person in the zone outside work hours.',
      alertTo: 'The stores in-charge.',
      nextStep: 'Confirm if the entry was approved.'
    },
    {
      key: 'object',
      time: '03:30',
      name: 'Left object',
      camera: 'Loading dock',
      colour: '#A78BFA',
      rule: 'An object left beyond your set time.',
      alertTo: 'Guard room.',
      nextStep: 'Inspect using your site procedure.'
    },
    {
      key: 'blocked',
      time: '05:05',
      name: 'Camera blocked',
      camera: 'Rear corridor',
      colour: '#34D399',
      rule: 'The view is covered or moved.',
      alertTo: 'Guard room and IT.',
      nextStep: 'Visit the camera and restore it.'
    }
  ];

  /* ── Timeline widget ── */
  const tlButtons  = document.querySelectorAll('.se-tl-btn');
  const frameImg   = document.getElementById('se-frame-img');
  const frameTag   = document.getElementById('se-frame-tag');
  const alertName  = document.getElementById('se-tl-alert-name');
  const ruleVal    = document.getElementById('se-tl-rule');
  const alertToVal = document.getElementById('se-tl-alertto');
  const nextVal    = document.getElementById('se-tl-next');

  function selectEvent(key) {
    const ev = EVENTS.find(e => e.key === key);
    if (!ev) return;

    tlButtons.forEach(btn => {
      const sel = btn.dataset.event === key;
      btn.setAttribute('aria-pressed', String(sel));
      /* colour top border on unselected */
      if (!sel) {
        const match = EVENTS.find(e => e.key === btn.dataset.event);
        if (match) btn.style.borderTopColor = match.colour;
      } else {
        btn.style.borderTopColor = '';
      }
    });

    if (frameImg)   frameImg.alt          = 'Camera view for ' + ev.name;
    if (frameTag)   frameTag.textContent  = ev.camera + ' \u00B7 ' + ev.time;
    if (alertName)  alertName.textContent = ev.name;
    if (ruleVal)    ruleVal.textContent   = ev.rule;
    if (alertToVal) alertToVal.textContent = ev.alertTo;
    if (nextVal)    nextVal.textContent   = ev.nextStep;
  }

  /* Set initial coloured top borders on all buttons */
  tlButtons.forEach(btn => {
    const match = EVENTS.find(e => e.key === btn.dataset.event);
    if (match) btn.style.borderTopColor = match.colour;
    btn.addEventListener('click', () => selectEvent(btn.dataset.event));
  });

  selectEvent('gate');

  /* ── Accordion ── */
  document.querySelectorAll('.se-acc-item').forEach(item => {
    const btn   = item.querySelector('.se-acc-q');
    const panel = item.querySelector('.se-acc-a');
    if (!btn || !panel) return;
    btn.addEventListener('click', () => {
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!expanded));
      panel.hidden = expanded;
    });
  });

  /* ── Quote form ── */
  const form = document.getElementById('se-form');
  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const nameEl    = document.getElementById('se-f-name');
      const companyEl = document.getElementById('se-f-company');
      const phoneEl   = document.getElementById('se-f-phone');
      const emailEl   = document.getElementById('se-f-email');
      const areasEl   = document.getElementById('se-f-areas');
      const errName   = document.getElementById('se-err-name');
      const errContact= document.getElementById('se-err-contact');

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
        companyEl && companyEl.value.trim() ? 'Company or society: ' + companyEl.value.trim() : '',
        phone ? 'Phone: ' + phone : '',
        email ? 'Email: ' + email : '',
        areasEl && areasEl.value.trim() ? '\nAreas and hours to protect:\n' + areasEl.value.trim() : ''
      ].filter(Boolean).join('\n');

      window.location.href =
        'mailto:official@cvframeiq.com?subject=' +
        encodeURIComponent('Security site assessment enquiry') +
        '&body=' +
        encodeURIComponent(lines);
    });
  }
})();
