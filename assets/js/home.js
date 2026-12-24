(function () {
  'use strict';

  var rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── Progress bar ── */
  var progressBar = document.querySelector('.home-progress');
  if (progressBar && !rm) {
    window.addEventListener('scroll', function () {
      var s = window.scrollY || 0;
      var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      progressBar.style.transform = 'scaleX(' + Math.min(s / max, 1) + ')';
    }, { passive: true });
  }

  /* ── Back-to-top visibility ── */
  function updateBackToTop() {
    var btn = document.querySelector('.back-to-top');
    if (!btn) return;
    btn.classList.toggle('is-visible',
      window.matchMedia('(max-width:767px)').matches && window.scrollY > 400);
  }
  window.addEventListener('scroll', updateBackToTop, { passive: true });
  window.addEventListener('resize', updateBackToTop, { passive: true });
  updateBackToTop();

  /* ── Shared reveal observer ── */
  if ('IntersectionObserver' in window && !rm) {
    var revealObs = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target;
        var delay = Number(el.dataset.ri || 0) * 80;
        setTimeout(function () { el.classList.add('is-visible'); }, delay);
        obs.unobserve(el);
      });
    }, { threshold: 0.08 });
    document.querySelectorAll('.hv5-reveal').forEach(function (el) {
      revealObs.observe(el);
    });
  } else {
    document.querySelectorAll('.hv5-reveal').forEach(function (el) {
      el.classList.add('is-visible');
    });
  }

  /* ── Hero comparison slider ── */
  (function () {
    var wrap = document.getElementById('heroSliderWrap');
    if (!wrap) return;
    var aiLayer = document.getElementById('heroSliderAi');
    var handle = document.getElementById('heroSliderHandle');
    if (!aiLayer || !handle) return;

    var pos = 50;

    function setPos(p) {
      pos = Math.max(0, Math.min(100, p));
      aiLayer.style.clipPath = 'inset(0 0 0 ' + pos + '%)';
      handle.style.left = pos + '%';
      handle.setAttribute('aria-valuenow', Math.round(pos));
    }
    setPos(50);

    /* Intro sweep */
    if (!rm) {
      setTimeout(function () {
        var steps = [{ t: 72, d: 900 }, { t: 38, d: 700 }];
        var i = 0;
        function next() {
          if (i >= steps.length) return;
          var st = steps[i++], from = pos, to = st.t, t0 = performance.now();
          (function fr(now) {
            var p = Math.min((now - t0) / st.d, 1);
            setPos(from + (to - from) * (1 - Math.pow(1 - p, 3)));
            if (p < 1) requestAnimationFrame(fr);
            else setTimeout(next, 220);
          })(t0);
        }
        next();
      }, 900);
    }

    var dragging = false;
    handle.addEventListener('pointerdown', function (e) {
      dragging = true;
      handle.setPointerCapture(e.pointerId);
      e.preventDefault();
    });
    wrap.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var r = wrap.getBoundingClientRect();
      setPos(((e.clientX - r.left) / r.width) * 100);
    }, { passive: true });
    wrap.addEventListener('pointerup', function () { dragging = false; });
    wrap.addEventListener('pointercancel', function () { dragging = false; });

    /* Also allow clicking anywhere on the wrap to jump */
    wrap.addEventListener('click', function (e) {
      if (dragging) return;
      var r = wrap.getBoundingClientRect();
      setPos(((e.clientX - r.left) / r.width) * 100);
    });

    handle.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft')  { setPos(pos - 5); e.preventDefault(); }
      if (e.key === 'ArrowRight') { setPos(pos + 5); e.preventDefault(); }
      if (e.key === 'Home')       { setPos(0);   e.preventDefault(); }
      if (e.key === 'End')        { setPos(100); e.preventDefault(); }
    });
  })();

  /* ── Implementations tabs ── */
  (function () {
    var tablist = document.getElementById('implTablist');
    var panel   = document.getElementById('implPanel');
    if (!tablist || !panel) return;

    var tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
    var panelContent = panel.querySelector('.impl-panel-content');
    var items = window.IMPL_ITEMS || [];

    /* Pause/resume video when section leaves viewport */
    var implSection = document.getElementById('implementations');
    if ('IntersectionObserver' in window && implSection) {
      new IntersectionObserver(function (entries) {
        var video = panel.querySelector('video');
        if (!video) return;
        if (entries[0].isIntersecting) video.play && video.play().catch(function(){});
        else video.pause && video.pause();
      }, { threshold: 0 }).observe(implSection);
    }

    document.addEventListener('visibilitychange', function () {
      var video = panel.querySelector('video');
      if (!video) return;
      if (document.hidden) video.pause && video.pause();
      else video.play && video.play().catch(function(){});
    });

    function renderPanel(item) {
      if (!panelContent) return;

      var mediaSrc  = item.mediaSrc  || '';
      var mediaType = item.mediaType || 'img';

      /* Media area */
      var mediaHtml;
      if (!mediaSrc) {
        mediaHtml =
          '<div class="impl-coming-soon" aria-label="Demo clip coming soon">' +
          '<svg width="52" height="52" viewBox="0 0 52 52" fill="none" aria-hidden="true">' +
          '<rect x="4" y="4" width="44" height="44" rx="10" stroke="currentColor" stroke-width="1.8"/>' +
          '<path d="M20 17l16 9-16 9V17z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>' +
          '</svg><span>Demo clip coming soon</span></div>';
      } else if (mediaType === 'video') {
        mediaHtml =
          '<video src="' + mediaSrc + '" muted loop playsinline preload="none"' +
          ' poster="' + (item.poster || '') + '"' +
          ' style="width:100%;height:100%;object-fit:cover"></video>';
      } else {
        mediaHtml =
          '<img src="' + mediaSrc + '" alt="' + (item.mediaAlt || item.title) + '"' +
          ' loading="lazy" width="800" height="500">';
      }

      /* Badge — only on real recordings */
      var badgeHtml = item.hasRecording
        ? '<span class="impl-rec-badge">Recorded from FrameIQ software</span>'
        : '';

      var tagsHtml = (item.tags || []).map(function (t) {
        return '<span class="impl-tag">' + t + '</span>';
      }).join('');

      var viewHref = item.pageHref || 'pages/ai-store.html';

      panelContent.innerHTML =
        '<div class="impl-media-frame">' + badgeHtml + mediaHtml + '</div>' +
        '<div class="impl-panel-body">' +
        '<p class="impl-panel-title">' + item.title + '</p>' +
        (item.desc ? '<p class="impl-panel-desc">' + item.desc + '</p>' : '') +
        '<div class="impl-panel-footer">' +
        '<div class="impl-tags">' + tagsHtml + '</div>' +
        '<a class="impl-view-btn" href="' + viewHref + '">View ' + item.title + '</a>' +
        '</div></div>';

      var video = panelContent.querySelector('video');
      if (video && !rm) {
        video.load();
        video.play().catch(function(){});
      }
    }

    function selectTab(index) {
      tabs.forEach(function (t, i) {
        var sel = i === index;
        t.setAttribute('aria-selected', String(sel));
        t.tabIndex = sel ? 0 : -1;
      });
      panel.setAttribute('aria-labelledby', 'impl-tab-' + index);
      var item = items[index];
      if (!item) return;
      if (rm) {
        renderPanel(item);
      } else {
        panelContent.classList.add('is-fading');
        setTimeout(function () {
          renderPanel(item);
          panelContent.classList.remove('is-fading');
        }, 220);
      }
    }

    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { selectTab(i); });
      tab.addEventListener('keydown', function (e) {
        var next = i;
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = (i + 1) % tabs.length;
        else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = (i - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End')  next = tabs.length - 1;
        else return;
        e.preventDefault();
        selectTab(next);
        tabs[next].focus();
      });
    });

    selectTab(0);
  })();

  /* ── Try it yourself ── */
  (function () {
    var radioGroup  = document.getElementById('tryCards');
    if (!radioGroup) return;
    var cards       = Array.from(radioGroup.querySelectorAll('[role="radio"]'));
    var liveRegion  = document.getElementById('tryLiveRegion');
    var samples     = window.TRY_SAMPLES || [];

    var mediaFrame  = document.getElementById('tryMediaFrame');
    var panelTitle  = document.getElementById('tryPanelTitle');
    var panelText   = document.getElementById('tryPanelText');
    var runBtn      = document.getElementById('tryRunBtn');
    var resultRow   = document.getElementById('tryResultRow');
    var uploadPanel = document.getElementById('tryUploadPanel');
    var normalPanel = document.getElementById('tryNormalPanel');

    var currentIndex  = 0;
    var showingOutput = false;

    function getMediaLabel() {
      return document.getElementById('tryMediaLabel');
    }

    function renderSample(index) {
      var s = samples[index];
      if (!s) return;
      showingOutput = false;

      if (s.isUpload) {
        if (uploadPanel) uploadPanel.classList.add('is-active');
        if (normalPanel) normalPanel.style.display = 'none';
        if (mediaFrame) {
          mediaFrame.innerHTML =
            '<div class="try-media-placeholder">' +
            '<svg width="52" height="52" viewBox="0 0 52 52" fill="none" aria-hidden="true">' +
            '<rect x="4" y="4" width="44" height="44" rx="10" stroke="currentColor" stroke-width="1.8"/>' +
            '<path d="M26 34V18M18 26l8-8 8 8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>' +
            '</svg><span>Send us your part</span></div>';
        }
        return;
      }

      if (uploadPanel) uploadPanel.classList.remove('is-active');
      if (normalPanel) normalPanel.style.display = '';

      /* Build media area */
      var mediaInner;
      if (s.noImage || !s.inputSrc) {
        /* No image exists — show SVG placeholder */
        mediaInner =
          '<div class="try-media-placeholder">' +
          '<svg width="52" height="52" viewBox="0 0 52 52" fill="none" aria-hidden="true">' +
          '<rect x="4" y="4" width="44" height="44" rx="10" stroke="currentColor" stroke-width="1.8"/>' +
          '<circle cx="26" cy="22" r="6" stroke="currentColor" stroke-width="1.8"/>' +
          '<path d="M10 44c0-8.8 7.2-16 16-16s16 7.2 16 16" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>' +
          '</svg><span>Image coming soon</span></div>' +
          '<span class="try-media-label" id="tryMediaLabel">Input image</span>' +
          '<div class="try-scan-line" id="tryScanLine"></div>';
      } else {
        mediaInner =
          '<img src="' + s.inputSrc + '" alt="' + (s.inputAlt || s.title) + '"' +
          ' width="800" height="450" loading="lazy">' +
          '<span class="try-media-label" id="tryMediaLabel">Input image</span>' +
          '<div class="try-scan-line" id="tryScanLine"></div>';
      }
      if (mediaFrame) mediaFrame.innerHTML = mediaInner;

      if (panelTitle) panelTitle.textContent = s.title;
      if (resultRow)  resultRow.innerHTML = '';

      if (runBtn) {
        if (s.hasOutput) {
          runBtn.textContent = 'Run detection';
          runBtn.disabled = false;
          runBtn.title = '';
        } else {
          runBtn.textContent = 'Output coming soon';
          runBtn.disabled = true;
          runBtn.title = 'No real output available yet for this sample';
        }
      }

      /* Panel text — never ask to press Run if it is disabled */
      if (panelText) {
        if (s.hasOutput) {
          panelText.textContent = 'Press Run detection to see the real FrameIQ output for this image.';
        } else {
          panelText.textContent = 'Output coming soon \u2014 real FrameIQ detections will appear here.';
        }
      }
    }

    function runDetection() {
      var s = samples[currentIndex];
      if (!s || !s.hasOutput) return;

      if (showingOutput) {
        /* Toggle back to input */
        showingOutput = false;
        renderSample(currentIndex);
        return;
      }

      if (runBtn) { runBtn.textContent = 'Running\u2026'; runBtn.disabled = true; }

      var scanLine = document.getElementById('tryScanLine');
      if (scanLine && !rm) scanLine.classList.add('is-scanning');

      setTimeout(function () {
        showingOutput = true;
        if (mediaFrame) {
          mediaFrame.innerHTML =
            '<img src="' + s.outputSrc + '" alt="' + (s.outputAlt || 'FrameIQ output') + '"' +
            ' width="800" height="450" loading="lazy">' +
            '<span class="try-media-label">FrameIQ output</span>';
        }
        if (panelText) panelText.textContent = s.outputText || 'Detection complete.';
        if (resultRow) {
          resultRow.innerHTML = (s.detections || []).map(function (d) {
            return '<span class="try-result-chip">' + d + '</span>';
          }).join('');
        }
        if (runBtn) { runBtn.textContent = 'Show input'; runBtn.disabled = false; }
        if (liveRegion) liveRegion.textContent = 'Detection complete';
      }, rm ? 0 : 1200);
    }

    function selectCard(index) {
      currentIndex = index;
      cards.forEach(function (c, i) {
        c.setAttribute('aria-checked', String(i === index));
        c.tabIndex = i === index ? 0 : -1;
      });
      renderSample(index);
    }

    cards.forEach(function (card, i) {
      card.addEventListener('click', function () { selectCard(i); });
      card.addEventListener('keydown', function (e) {
        var next = i;
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = (i + 1) % cards.length;
        else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = (i - 1 + cards.length) % cards.length;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End')  next = cards.length - 1;
        else return;
        e.preventDefault();
        selectCard(next);
        cards[next].focus();
      });
    });

    if (runBtn) runBtn.addEventListener('click', runDetection);
    selectCard(0);
  })();

})();

(function () {
  'use strict';

  /* ── ROI Calculator ── */
  var insp   = document.getElementById('roiInsp');
  var shifts = document.getElementById('roiShifts');
  var salary = document.getElementById('roiSalary');
  var share  = document.getElementById('roiShare');
  if (!insp || !shifts || !salary || !share) return;

  var inspVal   = document.getElementById('roiInspVal');
  var shiftsVal = document.getElementById('roiShiftsVal');
  var salaryVal = document.getElementById('roiSalaryVal');
  var shareVal  = document.getElementById('roiShareVal');
  var costEl    = document.getElementById('roiCost');
  var saveEl    = document.getElementById('roiSave');
  var hoursEl   = document.getElementById('roiHours');

  function inr(n) {
    return '\u20B9' + Math.round(n).toLocaleString('en-IN');
  }

  function setPct(el) {
    var min = Number(el.min), max = Number(el.max), val = Number(el.value);
    el.style.setProperty('--roi-pct', ((val - min) / (max - min) * 100).toFixed(1) + '%');
  }

  function calc() {
    var i  = Number(insp.value);
    var sh = Number(shifts.value);
    var sa = Number(salary.value);
    var sp = Number(share.value) / 100;

    var yearlyCost  = i * sh * sa * 12;
    var saving      = yearlyCost * sp;
    var hoursFreed  = i * sh * 8 * 300 * sp;

    if (inspVal)   inspVal.textContent   = i;
    if (shiftsVal) shiftsVal.textContent = sh;
    if (salaryVal) salaryVal.textContent = inr(sa);
    if (shareVal)  shareVal.textContent  = Math.round(sp * 100) + '%';
    if (costEl)    costEl.textContent    = inr(yearlyCost);
    if (saveEl)    saveEl.textContent    = inr(saving);
    if (hoursEl)   hoursEl.textContent   = Math.round(hoursFreed).toLocaleString('en-IN');

    /* Update aria-valuenow and filled track */
    insp.setAttribute('aria-valuenow',   insp.value);
    shifts.setAttribute('aria-valuenow', shifts.value);
    salary.setAttribute('aria-valuenow', salary.value);
    share.setAttribute('aria-valuenow',  share.value);
    setPct(insp); setPct(shifts); setPct(salary); setPct(share);
  }

  [insp, shifts, salary, share].forEach(function (el) {
    el.addEventListener('input', calc);
  });

  calc(); /* initialise with defaults */
})();

(function () {
  'use strict';

  /* ── FAQ accordion ── */
  var accordion = document.getElementById('faqAccordion');
  if (accordion) {
    var items = Array.from(accordion.querySelectorAll('.faq-item'));

    function openItem(item) {
      var btn   = item.querySelector('.faq-btn');
      var panel = item.querySelector('.faq-panel');
      if (!btn || !panel) return;
      item.classList.add('is-open');
      btn.setAttribute('aria-expanded', 'true');
      panel.removeAttribute('hidden');
    }

    function closeItem(item) {
      var btn   = item.querySelector('.faq-btn');
      var panel = item.querySelector('.faq-panel');
      if (!btn || !panel) return;
      item.classList.remove('is-open');
      btn.setAttribute('aria-expanded', 'false');
      panel.setAttribute('hidden', '');
    }

    items.forEach(function (item) {
      var btn = item.querySelector('.faq-btn');
      if (!btn) return;
      btn.addEventListener('click', function () {
        var isOpen = item.classList.contains('is-open');
        /* Close all */
        items.forEach(closeItem);
        /* Re-open if it was closed */
        if (!isOpen) openItem(item);
      });
      /* Keyboard: Home/End navigate between buttons */
      btn.addEventListener('keydown', function (e) {
        var btns = items.map(function (i) { return i.querySelector('.faq-btn'); });
        var idx  = btns.indexOf(btn);
        if (e.key === 'ArrowDown') { e.preventDefault(); if (btns[idx + 1]) btns[idx + 1].focus(); }
        if (e.key === 'ArrowUp')   { e.preventDefault(); if (btns[idx - 1]) btns[idx - 1].focus(); }
        if (e.key === 'Home')      { e.preventDefault(); btns[0].focus(); }
        if (e.key === 'End')       { e.preventDefault(); btns[btns.length - 1].focus(); }
      });
    });
  }

  /* ── FAQ contact form ── */
  (function () {
    var form        = document.getElementById('faqForm');
    var submitBtn   = document.getElementById('faqSubmit');
    var idleEl      = document.getElementById('faqFormIdle');
    var fallbackEl  = document.getElementById('faqFormFallback');
    var successEl   = document.getElementById('faqFormSuccess');
    var resetBtn    = document.getElementById('faqFormReset');
    var mailtoLink  = document.getElementById('faqMailtoLink');
    var errSummary  = document.getElementById('faqErrSummary');
    if (!form) return;

    /* ── Validation helpers ── */
    function setErr(id, msg) {
      var el = document.getElementById(id);
      if (el) el.textContent = msg;
    }
    function clearErr(id) { setErr(id, ''); }

    function validateName() {
      var v = document.getElementById('faqName');
      if (!v) return true;
      if (!v.value.trim()) { setErr('faqNameErr', 'Please enter your name.'); return false; }
      clearErr('faqNameErr'); return true;
    }
    function validatePhone() {
      var v = document.getElementById('faqPhone');
      if (!v) return true;
      var raw = v.value.trim();
      if (!raw) { setErr('faqPhoneErr', 'Please enter your phone or WhatsApp number.'); return false; }
      /* Accept +91XXXXXXXXXX or 10-digit Indian number */
      if (!/^(\+91[\s-]?)?[6-9]\d{9}$/.test(raw.replace(/[\s-]/g, ''))) {
        setErr('faqPhoneErr', 'Enter a valid Indian phone number (10 digits or +91…).'); return false;
      }
      clearErr('faqPhoneErr'); return true;
    }
    function validateNeed() {
      var v = document.getElementById('faqNeed');
      if (!v) return true;
      if (v.value.trim().length < 5) { setErr('faqNeedErr', 'Please describe what you want to inspect.'); return false; }
      clearErr('faqNeedErr'); return true;
    }

    /* Live validation on blur */
    var nameEl  = document.getElementById('faqName');
    var phoneEl = document.getElementById('faqPhone');
    var needEl  = document.getElementById('faqNeed');
    if (nameEl)  nameEl.addEventListener('blur',  validateName);
    if (phoneEl) phoneEl.addEventListener('blur',  validatePhone);
    if (needEl)  needEl.addEventListener('blur',   validateNeed);

    /* ── Build prefilled mailto href ── */
    function buildMailto() {
      var name    = (nameEl  && nameEl.value.trim())  || '';
      var company = (document.getElementById('faqCompany') && document.getElementById('faqCompany').value.trim()) || '';
      var phone   = (phoneEl && phoneEl.value.trim()) || '';
      var need    = (needEl  && needEl.value.trim())  || '';
      var body = 'Name: ' + name + '\n' +
                 (company ? 'Company: ' + company + '\n' : '') +
                 'Phone: ' + phone + '\n\n' +
                 'What to inspect:\n' + need;
      return 'mailto:official@cvframeiq.com?subject=' +
             encodeURIComponent('Plant visit request') +
             '&body=' + encodeURIComponent(body);
    }

    /* ── Show states ── */
    function showFallback() {
      if (idleEl)     idleEl.hidden     = true;
      if (successEl)  successEl.hidden  = true;
      if (fallbackEl) {
        fallbackEl.hidden = false;
        if (mailtoLink) mailtoLink.href = buildMailto();
      }
    }
    function showSuccess() {
      if (idleEl)     idleEl.hidden     = true;
      if (fallbackEl) fallbackEl.hidden = true;
      if (successEl)  successEl.hidden  = false;
    }
    function showIdle() {
      if (fallbackEl) fallbackEl.hidden = true;
      if (successEl)  successEl.hidden  = true;
      if (idleEl)     idleEl.hidden     = false;
      form.reset();
      ['faqNameErr','faqPhoneErr','faqNeedErr'].forEach(clearErr);
      if (errSummary) errSummary.textContent = '';
    }

    if (resetBtn) resetBtn.addEventListener('click', showIdle);

    /* ── Submit ── */
    form.addEventListener('submit', function (e) {
      e.preventDefault();

      /* Honeypot check */
      var hp = form.querySelector('[name="_gotcha"]');
      if (hp && hp.value) return;

      var ok = validateName() & validatePhone() & validateNeed();
      if (!ok) {
        if (errSummary) errSummary.textContent = 'Please fix the errors above before submitting.';
        /* Focus first error field */
        var firstErr = form.querySelector('.faq-err:not(:empty)');
        if (firstErr) {
          var field = firstErr.previousElementSibling;
          if (field && field.focus) field.focus();
        }
        return;
      }
      if (errSummary) errSummary.textContent = '';

      var endpoint = (window.FORM_ENDPOINT || '').trim();

      /* No endpoint configured — go straight to fallback */
      if (!endpoint) {
        showFallback();
        return;
      }

      /* Attempt fetch */
      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Sending\u2026'; }

      var payload = {
        name:    nameEl  ? nameEl.value.trim()  : '',
        company: document.getElementById('faqCompany') ? document.getElementById('faqCompany').value.trim() : '',
        phone:   phoneEl ? phoneEl.value.trim() : '',
        need:    needEl  ? needEl.value.trim()  : '',
        source:  'home-faq'
      };

      fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload)
      })
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        showSuccess();
      })
      .catch(function () {
        showFallback();
      })
      .finally(function () {
        if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Request Plant Visit'; }
      });
    });
  })();

})();
