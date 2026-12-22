(() => {
  'use strict';

  const section = document.querySelector('.hs-story');
  if (!section) return;

  const runway  = section.querySelector('.hs-runway');
  const stage   = section.querySelector('.hs-stage');
  if (!runway || !stage) return;

  const beats       = Array.from(section.querySelectorAll('[data-hs-beat]'));
  const counter     = section.querySelector('.hs-counter');
  const progressDot = section.querySelector('.hs-progress__dot');
  const rings       = Array.from(section.querySelectorAll('.hs-ring'));
  const dots        = Array.from(section.querySelectorAll('.hs-dot'));
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mobileVP      = window.matchMedia('(max-width: 767px)');

  let activeBeat = -1;
  let rafId      = 0;

  // ── Story-active class for mobile FAB hiding ──
  let storyObserver = null;
  function watchStoryVisibility() {
    if (storyObserver) storyObserver.disconnect();
    document.body.classList.remove('story-active');
    if (!mobileVP.matches || !('IntersectionObserver' in window)) return;
    storyObserver = new IntersectionObserver((entries) => {
      document.body.classList.toggle('story-active',
        Boolean(entries[0] && entries[0].isIntersecting));
    }, { threshold: 0 });
    storyObserver.observe(section);
  }
  watchStoryVisibility();
  mobileVP.addEventListener
    ? mobileVP.addEventListener('change', watchStoryVisibility)
    : mobileVP.addListener(watchStoryVisibility);

  // ── Background image layers ──
  const bgImgs = [0, 1, 2].map(i => document.getElementById('hs-bg-' + i));
  bgImgs.forEach(img => {
    if (img) img.addEventListener('error', () => { img.style.display = 'none'; });
  });

  function setBgLayer(index) {
    bgImgs.forEach((img, i) => {
      if (img) img.classList.toggle('is-active', i === index);
    });
  }

  // ── Word splitting ──
  function splitWords(element) {
    if (element.dataset.hsReady) return;
    const text = element.textContent.trim();
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    const textNodes = [];
    while (walker.nextNode()) textNodes.push(walker.currentNode);
    let index = 0;
    textNodes.forEach((textNode) => {
      const fragment = document.createDocumentFragment();
      textNode.textContent.split(/(\s+)/).forEach((part) => {
        if (!part || /^\s+$/.test(part)) {
          fragment.append(document.createTextNode(part));
          return;
        }
        const word = document.createElement('span');
        word.className = 'hs-word';
        word.setAttribute('aria-hidden', 'true');
        word.textContent = part;
        word.style.setProperty('--hs-word-index', String(index));
        fragment.append(word);
        index += 1;
      });
      textNode.replaceWith(fragment);
    });
    element.setAttribute('aria-label', text);
    element.dataset.hsReady = 'true';
  }

  section.querySelectorAll('[data-hs-words]').forEach(splitWords);
  const wordGroups = beats.map((beat) => Array.from(beat.querySelectorAll('.hs-word')));

  // ── Beat switching ──
  function setBeat(index) {
    if (index === activeBeat) return;
    const prev = activeBeat;
    activeBeat = index;
    beats.forEach((beat, i) => {
      const active  = i === index;
      const leaving = i === prev;
      beat.classList.toggle('is-current', active);
      beat.classList.toggle('is-leaving', leaving);
      beat.setAttribute('aria-hidden', String(!active));
      if (leaving) {
        window.setTimeout(() => {
          if (i !== activeBeat) beat.classList.remove('is-leaving');
        }, 650);
      }
    });
    if (counter) counter.textContent = `${String(index + 1).padStart(2, '0')} / 03`;
    setBgLayer(index);
  }

  // ── Main render — reads layout ONCE, writes only CSS vars / classList ──
  function render() {
    rafId = 0;

    if (reducedMotion.matches) {
      // Reduced-motion: show all beats statically
      activeBeat = -1;
      beats.forEach((beat) => beat.setAttribute('aria-hidden', 'false'));
      wordGroups.flat().forEach((word) => word.classList.add('is-lit'));
      rings.forEach((ring) => { ring.style.transform = ''; });
      dots.forEach((dot)  => { dot.style.transform  = ''; });
      if (progressDot) progressDot.style.top = '';
      if (counter) counter.textContent = '01 / 03';
      setBgLayer(0);
      return;
    }

    // Read layout once — no forced reflow in the write phase below
    const runwayTop    = runway.getBoundingClientRect().top;
    const runwayH      = runway.offsetHeight;
    const stageH       = stage.offsetHeight;
    // travel = scrollable distance inside the runway (runway minus one viewport)
    const travel       = Math.max(1, runwayH - stageH);
    // progress: 0 when stage first pins, 1 when runway bottom reaches viewport bottom
    const scrolled     = -runwayTop;
    const progress     = Math.min(1, Math.max(0, scrolled / travel));

    const N            = beats.length;                       // 3
    const beatFloat    = Math.min(N, progress * N);
    const index        = Math.min(N - 1, Math.floor(beatFloat));
    // beatProgress: 0→1 within the current beat
    const beatProgress = Math.min(1, beatFloat - index);

    // ── Writes (no layout reads below this line) ──
    section.style.setProperty('--hs-progress', progress.toFixed(4));
    section.style.setProperty('--hs-x', `${25 + progress * 50}%`);
    section.style.setProperty('--hs-y', `${24 + progress * 34}%`);

    setBeat(index);

    // Word-by-word highlight advances continuously with beatProgress
    wordGroups.forEach((words, beatIndex) => {
      words.forEach((word, wordIndex) => {
        const lit = beatIndex === index &&
          wordIndex / Math.max(words.length, 1) <= beatProgress + 0.08;
        word.classList.toggle('is-lit', lit);
      });
    });

    if (progressDot) progressDot.style.top = `${progress * 100}%`;

    rings.forEach((ring, i) => {
      const dir = i % 2 ? 1 : -1;
      ring.style.transform =
        `translate3d(-50%, calc(-50% + ${dir * progress * (18 + i * 12)}px), 0)`;
    });
    dots.forEach((dot, i) => {
      const dir = i % 2 ? -1 : 1;
      dot.style.transform = `translate3d(0, ${dir * progress * (14 + i * 10)}px, 0)`;
    });
  }

  function schedule() {
    if (!rafId) rafId = window.requestAnimationFrame(render);
  }

  // Passive listeners — NEVER call preventDefault
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  reducedMotion.addEventListener('change', schedule);

  // Pause when tab is hidden, resume when visible
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') schedule();
  });

  render();
})();
