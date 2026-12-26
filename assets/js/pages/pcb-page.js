(() => {
  'use strict';

  document.querySelectorAll(
    'meta[property="og:image"], meta[name="twitter:image"]'
  ).forEach(meta => meta.remove());

  const pcbImageMetaObserver = new MutationObserver(() => {
    document.querySelectorAll(
      'meta[property="og:image"], meta[name="twitter:image"]'
    ).forEach(meta => meta.remove());
  });
  pcbImageMetaObserver.observe(document.head, {
    childList: true,
    subtree: true
  });

  const defects = {
    'missing-hole': {
      name: 'missing hole',
      what: 'A pad that should be drilled has no hole.',
      why: 'The component lead cannot be fitted.',
      aria: 'Bare PCB board with missing hole in the lower-right pad'
    },
    'short-circuit': {
      name: 'short circuit',
      what: 'Extra copper joins two tracks that should be separate.',
      why: 'Current takes the wrong path and the board can fail.',
      aria: 'Bare PCB board with a short circuit between copper tracks'
    },
    'open-circuit': {
      name: 'open circuit',
      what: 'A track is broken.',
      why: 'The signal never reaches the other side.',
      aria: 'Bare PCB board with an open circuit in the middle track'
    },
    'mouse-bite': {
      name: 'mouse bite',
      what: 'Small bites are missing from the edge of a track.',
      why: 'The track is narrower and weaker at that point.',
      aria: 'Bare PCB board with mouse bite damage along a copper track'
    },
    'spur': {
      name: 'spur',
      what: 'A thin spike of copper sticks out from a track.',
      why: 'It can reach a neighbour and cause a short.',
      aria: 'Bare PCB board with a copper spur near a track'
    },
    'spurious-copper': {
      name: 'spurious copper',
      what: 'Copper is left where there should be bare board.',
      why: 'It reduces spacing and can cause faults.',
      aria: 'Bare PCB board with a spurious copper blob'
    }
  };

  const buttons = document.querySelectorAll('.pcb-defect-button');
  const layers = document.querySelectorAll('.pcb-defect-layer');
  const withLabel = document.getElementById('pcb-with-label');
  const what = document.getElementById('pcb-defect-what');
  const why = document.getElementById('pcb-defect-why');
  const defectSvg = document.getElementById('pcb-defect-svg');

  function selectDefect(key) {
    const defect = defects[key];
    if (!defect) return;

    buttons.forEach(button => {
      const selected = button.dataset.defect === key;
      button.classList.toggle('is-on', selected);
      button.setAttribute('aria-pressed', String(selected));
    });

    layers.forEach(layer => {
      layer.hidden = layer.dataset.layer !== key;
    });

    if (withLabel) withLabel.textContent = 'With ' + defect.name;
    if (what) what.textContent = defect.what;
    if (why) why.textContent = defect.why;
    if (defectSvg) defectSvg.setAttribute('aria-label', defect.aria);
  }

  buttons.forEach(button => {
    button.addEventListener('click', () => selectDefect(button.dataset.defect));
  });

  selectDefect('missing-hole');

  document.querySelectorAll('.pcb-acc-item').forEach(item => {
    const button = item.querySelector('.pcb-acc-q');
    const panel = item.querySelector('.pcb-acc-a');
    if (!button || !panel) return;

    button.addEventListener('click', () => {
      const expanded = button.getAttribute('aria-expanded') === 'true';
      button.setAttribute('aria-expanded', String(!expanded));
      panel.hidden = expanded;
    });
  });

  const form = document.getElementById('pcb-form');
  if (form) {
    form.addEventListener('submit', event => {
      event.preventDefault();

      const nameEl = document.getElementById('pcb-f-name');
      const companyEl = document.getElementById('pcb-f-company');
      const phoneEl = document.getElementById('pcb-f-phone');
      const emailEl = document.getElementById('pcb-f-email');
      const boardEl = document.getElementById('pcb-f-board');
      const errName = document.getElementById('pcb-err-name');
      const errContact = document.getElementById('pcb-err-contact');

      if (errName) errName.textContent = '';
      if (errContact) errContact.textContent = '';

      let valid = true;
      if (!nameEl.value.trim()) {
        if (errName) errName.textContent = 'Please enter your name.';
        nameEl.focus();
        valid = false;
      }

      const phone = phoneEl.value.trim();
      const email = emailEl.value.trim();
      if (!phone && !email) {
        if (errContact) errContact.textContent = 'Please enter a phone number or email address.';
        if (valid) phoneEl.focus();
        valid = false;
      }

      if (!valid) return;

      const lines = [
        'Name: ' + nameEl.value.trim(),
        companyEl.value.trim() ? 'Company: ' + companyEl.value.trim() : '',
        phone ? 'Phone: ' + phone : '',
        email ? 'Email: ' + email : '',
        boardEl.value.trim() ? '\nBoard type and line speed:\n' + boardEl.value.trim() : ''
      ].filter(Boolean).join('\n');

      window.location.href =
        'mailto:official@cvframeiq.com?subject=' +
        encodeURIComponent('PCB Guardian demo enquiry') +
        '&body=' +
        encodeURIComponent(lines);
    });
  }
})();
