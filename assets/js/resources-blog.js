(() => {
  'use strict';

  /* ── Static article data ── */
  const ARTICLES = [
    {
      slug:     'edge-vs-cloud-video-analytics',
      category: 'Technology',
      title:    "Edge vs Cloud Video Analytics: What's Right for You?",
      desc:     'A comprehensive comparison of processing architectures to help you choose the best deployment strategy for your computer vision needs.',
      author:   { initials: 'JW', name: 'James Wilson' },
      date:     '1/28/2025',
      readTime: '7 min read',
      imgSrc:   '',
      imgAlt:   'Edge and cloud AI video analytics architecture comparison',
      href:     'blog-article.html?slug=edge-vs-cloud-video-analytics'
    },
    {
      slug:     'revolutionizing-traffic-management-with-ai',
      category: 'Smart Cities',
      title:    'Revolutionizing Traffic Management with AI',
      desc:     'How computer vision is solving congestion, improving safety, and making cities smarter through real-time traffic analysis.',
      author:   { initials: 'AT', name: 'Alex Thompson' },
      date:     '2/1/2025',
      readTime: '5 min read',
      imgSrc:   '',
      imgAlt:   'AI-powered traffic management system monitoring city intersections',
      href:     'blog-article.html?slug=revolutionizing-traffic-management-with-ai'
    },
    {
      slug:     'ai-in-agriculture-monitoring-crops-from-above',
      category: 'Agriculture',
      title:    'AI in Agriculture: Monitoring Crops from Above',
      desc:     'Leveraging drone imagery and deep learning to optimize crop yields, detect diseases early, and automate farming operations.',
      author:   { initials: 'PS', name: 'Priya Sharma' },
      date:     '1/25/2025',
      readTime: '6 min read',
      imgSrc:   '',
      imgAlt:   'AI monitoring crops from above using drone imagery and deep learning',
      href:     'blog-article.html?slug=ai-in-agriculture-monitoring-crops-from-above'
    }
  ];

  /* ── DOM refs ── */
  const grid    = document.getElementById('bl-grid');
  const emptyEl = document.getElementById('bl-empty');
  const tabsEl  = document.getElementById('bl-tabs');
  const clearBtn = document.getElementById('bl-clear');

  if (!grid || !tabsEl) return;

  /* ── State ── */
  let activeCategory = 'All';

  /* ── Build image element; returns div with plain box if image missing ── */
  function makeImgWrap(article, isFeatured) {
    const wrap = document.createElement('div');
    wrap.className = 'bl-card-img';

    if (!article.imgSrc) {
      wrap.classList.add('bl-card-img--empty');
      wrap.setAttribute('role', 'img');
      wrap.setAttribute('aria-label', article.imgAlt);
      return wrap;
    }

    const img = document.createElement('img');
    img.src    = article.imgSrc;
    img.alt    = article.imgAlt;
    img.width  = 1200;
    img.height = isFeatured ? 800 : 750;
    img.decoding = 'async';
    if (!isFeatured) img.loading = 'lazy';

    img.addEventListener('error', () => {
      wrap.innerHTML = '';
      wrap.classList.add('bl-card-img--empty');
      const icon = document.createElement('i');
      icon.className = 'bi bi-image';
      icon.setAttribute('aria-hidden', 'true');
      wrap.appendChild(icon);
    });

    wrap.appendChild(img);
    return wrap;
  }

  /* ── Build card body ── */
  function makeBody(article, isFeatured) {
    const body = document.createElement('div');
    body.className = 'bl-card-body';

    // Category pill
    const pill = document.createElement('span');
    pill.className = 'bl-pill';
    pill.textContent = article.category;
    body.appendChild(pill);

    // Title
    const h = document.createElement(isFeatured ? 'h2' : 'h3');
    h.className = 'bl-card-title';
    h.textContent = article.title;
    body.appendChild(h);

    // Description
    const desc = document.createElement('p');
    desc.className = 'bl-card-desc';
    desc.textContent = article.desc;
    body.appendChild(desc);

    // Author row
    const meta = document.createElement('div');
    meta.className = 'bl-card-meta';

    const avatar = document.createElement('span');
    avatar.className = 'bl-avatar';
    avatar.setAttribute('aria-hidden', 'true');
    avatar.textContent = article.author.initials;
    meta.appendChild(avatar);

    const info = document.createElement('span');
    info.className = 'bl-meta-info';
    info.innerHTML =
      `<span class="bl-meta-name">${article.author.name}</span>` +
      `<span class="bl-meta-sub">${article.date} &middot; ${article.readTime}</span>`;
    meta.appendChild(info);
    body.appendChild(meta);

    // Read more
    const rm = document.createElement('span');
    rm.className = 'bl-read-more';
    rm.innerHTML = 'Read more <i class="bi bi-arrow-right" aria-hidden="true"></i>';
    body.appendChild(rm);

    return body;
  }

  /* ── Build a card element ── */
  function makeCard(article, featured) {
    const a = document.createElement('a');
    a.href = article.href;
    a.className = featured ? 'bl-card bl-card--featured' : 'bl-card';
    a.dataset.cat = article.category;
    a.setAttribute('aria-label', article.title);

    if (!featured) a.appendChild(makeImgWrap(article, featured));
    a.appendChild(makeBody(article, featured));
    return a;
  }

  /* ── Render grid ── */
  function render() {
    const filtered = ARTICLES.filter(
      a => activeCategory === 'All' || a.category === activeCategory
    );

    grid.replaceChildren();

    if (filtered.length === 0) {
      emptyEl.hidden = false;
      return;
    }
    emptyEl.hidden = true;

    // First article is featured (full-width, image-left) only when showing All
    // or when the first filtered result is Technology. When a specific filter is
    // active the Technology card uses the normal layout per spec.
    filtered.forEach((article, i) => {
      const isFeatured = activeCategory === 'All' && i === 0;
      grid.appendChild(makeCard(article, isFeatured));
    });
  }

  /* ── Tab wiring ── */
  const tabs = [...tabsEl.querySelectorAll('.bl-tab')];

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      activeCategory = tab.dataset.cat;
      tabs.forEach(t => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-pressed', String(active));
      });
      render();
    });
  });

  clearBtn?.addEventListener('click', () => {
    activeCategory = 'All';
    tabs.forEach(t => {
      const active = t.dataset.cat === 'All';
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-pressed', String(active));
    });
    render();
  });

  /* ── Init ── */
  render();
})();
