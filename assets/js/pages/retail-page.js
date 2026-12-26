/* retail-page.js — Retail sector page interactions. Prefix: rt- */
(() => {
  'use strict';

  /* ── Zone data ── */
  const ZONES = [
    {
      key: 'entrance',
      name: 'Entrance',
      label: 'Footfall counting',
      checks: 'People coming in and going out.',
      gets: 'Footfall by hour and day.'
    },
    {
      key: 'aisles',
      name: 'Aisles',
      label: 'Where shoppers stop',
      checks: 'How busy each aisle is and where people stop.',
      gets: 'A view of popular and ignored areas.'
    },
    {
      key: 'shelves',
      name: 'Shelves',
      label: 'Gaps and refills',
      checks: 'Gaps and empty facings.',
      gets: 'A refill alert with the shelf location.'
    },
    {
      key: 'checkout',
      name: 'Checkout',
      label: 'Queue alerts',
      checks: 'Number of people waiting at each counter.',
      gets: 'An alert to open another counter.'
    },
    {
      key: 'stockroom',
      name: 'Stockroom',
      label: 'After-hours entry',
      checks: 'Entry outside allowed hours.',
      gets: 'A time-stamped alert for the manager.'
    }
  ];

  /* ── Zone widget ── */
  const zoneButtons = document.querySelectorAll('.rt-zone-btn');
  const zoneImg     = document.getElementById('rt-zone-img');
  const zoneTag     = document.getElementById('rt-zone-tag');
  const zoneChecks  = document.getElementById('rt-zone-checks');
  const zoneGets    = document.getElementById('rt-zone-gets');

  function selectZone(key) {
    const zone = ZONES.find(z => z.key === key);
    if (!zone) return;

    zoneButtons.forEach(btn => {
      const selected = btn.dataset.zone === key;
      btn.setAttribute('aria-pressed', String(selected));
    });

    if (zoneImg) {
      zoneImg.alt = 'Camera view of the ' + zone.name + ' area';
    }
    if (zoneTag)    zoneTag.textContent    = zone.name;
    if (zoneChecks) zoneChecks.textContent = zone.checks;
    if (zoneGets)   zoneGets.textContent   = zone.gets;
  }

  zoneButtons.forEach(btn => {
    btn.addEventListener('click', () => selectZone(btn.dataset.zone));
  });

  selectZone('entrance');

  /* ── Calculator ── */
  const sVisitors = document.getElementById('rt-s-visitors');
  const sBills    = document.getElementById('rt-s-bills');
  const sAvgBill  = document.getElementById('rt-s-avgbill');
  const vVisitors = document.getElementById('rt-sv-visitors');
  const vBills    = document.getElementById('rt-sv-bills');
  const vAvgBill  = document.getElementById('rt-sv-avgbill');
  const outConv   = document.getElementById('rt-out-conv');
  const outExtra  = document.getElementById('rt-out-extra');

  function fmtINR(n) {
    return '\u20B9' + Math.round(n).toLocaleString('en-IN');
  }

  function calcUpdate() {
    if (!sVisitors || !sBills || !sAvgBill) return;
    const visitors = parseInt(sVisitors.value, 10);
    const billsRaw = parseInt(sBills.value, 10);
    const avgBill  = parseInt(sAvgBill.value, 10);
    const bills    = Math.min(billsRaw, visitors);

    if (vVisitors) vVisitors.textContent = visitors.toLocaleString('en-IN');
    if (vBills)    vBills.textContent    = bills.toLocaleString('en-IN');
    if (vAvgBill)  vAvgBill.textContent  = fmtINR(avgBill);

    const convPct  = visitors > 0 ? Math.round((bills / visitors) * 100) : 0;
    const extraSales = Math.min(visitors / 100, visitors - bills) * avgBill * 30;

    if (outConv)  outConv.textContent  = convPct + '%';
    if (outExtra) outExtra.textContent = fmtINR(extraSales);

    /* sync aria-valuenow */
    [sVisitors, sBills, sAvgBill].forEach(s => {
      s.setAttribute('aria-valuenow', s.value);
    });
  }

  [sVisitors, sBills, sAvgBill].forEach(s => {
    if (s) s.addEventListener('input', calcUpdate);
  });

  calcUpdate();

  /* ── Accordion ── */
  document.querySelectorAll('.rt-acc-item').forEach(item => {
    const btn   = item.querySelector('.rt-acc-q');
    const panel = item.querySelector('.rt-acc-a');
    if (!btn || !panel) return;
    btn.addEventListener('click', () => {
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!expanded));
      panel.hidden = expanded;
    });
  });

  /* ── Quote form ── */
  const form = document.getElementById('rt-form');
  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const nameEl    = document.getElementById('rt-f-name');
      const storeEl   = document.getElementById('rt-f-store');
      const phoneEl   = document.getElementById('rt-f-phone');
      const emailEl   = document.getElementById('rt-f-email');
      const detailEl  = document.getElementById('rt-f-detail');
      const errName   = document.getElementById('rt-err-name');
      const errContact= document.getElementById('rt-err-contact');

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
        storeEl  && storeEl.value.trim()  ? 'Store or company: ' + storeEl.value.trim()  : '',
        phone ? 'Phone: ' + phone : '',
        email ? 'Email: ' + email : '',
        detailEl && detailEl.value.trim() ? '\nNumber of stores and what to check:\n' + detailEl.value.trim() : ''
      ].filter(Boolean).join('\n');

      window.location.href =
        'mailto:official@cvframeiq.com?subject=' +
        encodeURIComponent('Retail store visit enquiry') +
        '&body=' +
        encodeURIComponent(lines);
    });
  }
})();
