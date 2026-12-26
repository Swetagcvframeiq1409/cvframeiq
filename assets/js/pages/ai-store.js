(() => {
  'use strict';

  /* ── Product data ── */
  const allProducts = Array.isArray(window.AI_PRODUCTS) ? window.AI_PRODUCTS : [];
  const products = allProducts.filter(p => p.status !== 'demo scene only');

  /* ── Icon map ── */
  const ICON_MAP = {
    traffic:    'cone-striped',
    shield:     'shield-check',
    retail:     'shop',
    inspection: 'tools',
    health:     'heart-pulse',
    agriculture:'leaf',
    circuit:    'cpu'
  };

  /* ── Category order ── */
  const CAT_ORDER = ['All','Safety','Retail','Traffic','Health','Industry','Agriculture'];

  /* ── DOM refs ── */
  const filtersEl   = document.getElementById('as-filters');
  const gridEl      = document.getElementById('as-grid');
  const emptyEl     = document.getElementById('as-empty');
  const countEl     = document.getElementById('as-result-count');
  const heroSearch  = document.getElementById('as-hero-search');
  const exploreBtn  = document.getElementById('as-search-explore');
  const clearBtn    = document.getElementById('as-clear');
  const barEl       = document.getElementById('as-enquiry-bar');
  const barLabel    = document.getElementById('as-bar-label');
  const barSend     = document.getElementById('as-bar-send');
  const productCountEl = document.getElementById('as-product-count');
  const catCountEl     = document.getElementById('as-cat-count');

  if (!filtersEl || !gridEl || !emptyEl || !countEl) return;

  /* ── State ── */
  let activeCategory = 'All';
  let searchQuery    = '';
  const shortlist    = new Map(); // slug → name

  /* ── Computed counts ── */
  const uniqueCats = new Set(products.map(p => p.category));
  if (productCountEl) productCountEl.textContent = String(products.length);
  if (catCountEl)     catCountEl.textContent     = String(uniqueCats.size);

  /* ── Build filter pills ── */
  function buildFilters() {
    const available = CAT_ORDER.filter(c => c === 'All' || uniqueCats.has(c));
    filtersEl.replaceChildren();
    available.forEach(cat => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'as-filter-pill';
      btn.textContent = cat;
      btn.setAttribute('aria-pressed', String(cat === activeCategory));
      btn.addEventListener('click', () => {
        activeCategory = cat;
        filtersEl.querySelectorAll('.as-filter-pill').forEach(b =>
          b.setAttribute('aria-pressed', String(b.textContent === activeCategory))
        );
        render();
      });
      filtersEl.appendChild(btn);
    });
  }

  /* ── Build blank product image frame ── */
  function buildImageFrame(product) {
    const wrap = document.createElement('div');
    wrap.className = 'as-card-image';

    const image = document.createElement('img');
    image.className = 'as-card-image-placeholder';
    image.alt = `${product.name} – image coming soon`;
    image.width = 640;
    image.height = 368;
    wrap.appendChild(image);

    const note = document.createElement('span');
    note.className = 'as-image-note';
    note.setAttribute('aria-hidden', 'true');
    note.textContent = 'Image coming soon';
    wrap.appendChild(note);

    const badge = document.createElement('span');
    badge.className = 'as-card-category-badge';
    badge.textContent = product.category;
    wrap.appendChild(badge);

    return wrap;
  }

  /* ── Build card ── */
  function makeCard(product) {
    const article = document.createElement('article');
    article.className = 'as-card';

    // Product image frame
    article.appendChild(buildImageFrame(product));

    // Body
    const body = document.createElement('div');
    body.className = 'as-card-body';

    // Icon + name
    const header = document.createElement('div');
    header.className = 'as-card-header';
    const iconEl = document.createElement('div');
    iconEl.className = 'as-card-icon';
    iconEl.setAttribute('aria-hidden', 'true');
    const iconName = ICON_MAP[product.icon] || 'camera-video';
    iconEl.innerHTML = `<i class="bi bi-${iconName}"></i>`;
    const nameEl = document.createElement('h3');
    nameEl.className = 'as-card-name';
    nameEl.textContent = product.name;
    header.append(iconEl, nameEl);
    body.appendChild(header);

    // Description (full)
    const desc = document.createElement('p');
    desc.className = 'as-card-desc';
    desc.textContent = product.summary;
    body.appendChild(desc);

    // Bullets
    const ul = document.createElement('ul');
    ul.className = 'as-card-caps';
    product.capabilities.forEach(cap => {
      const li = document.createElement('li');
      li.textContent = cap;
      ul.appendChild(li);
    });
    body.appendChild(ul);

    // Add to enquiry button
    const enqBtn = document.createElement('button');
    enqBtn.type = 'button';
    enqBtn.className = 'as-btn as-card-enq';
    const isAdded = shortlist.has(product.slug);
    enqBtn.textContent = isAdded ? '✓ Added to enquiry' : 'Add to enquiry';
    if (isAdded) enqBtn.classList.add('is-added');
    enqBtn.setAttribute('aria-pressed', String(isAdded));
    enqBtn.addEventListener('click', () => {
      if (shortlist.has(product.slug)) {
        shortlist.delete(product.slug);
      } else {
        shortlist.set(product.slug, product.name);
      }
      updateBar();
      // Toggle this button without full re-render
      const added = shortlist.has(product.slug);
      enqBtn.textContent = added ? '✓ Added to enquiry' : 'Add to enquiry';
      enqBtn.classList.toggle('is-added', added);
      enqBtn.setAttribute('aria-pressed', String(added));
    });
    body.appendChild(enqBtn);

    article.appendChild(body);
    return article;
  }

  /* ── Update enquiry bar ── */
  function updateBar() {
    if (!barEl || !barLabel || !barSend) return;
    const n = shortlist.size;
    if (n === 0) {
      barEl.hidden = true;
      return;
    }
    barEl.hidden = false;
    barLabel.textContent = `${n} product${n > 1 ? 's' : ''} shortlisted`;
    const names = [...shortlist.values()].join('\n');
    const subject = encodeURIComponent('Product enquiry');
    const body = encodeURIComponent(names);
    barSend.href = `mailto:official@cvframeiq.com?subject=${subject}&body=${body}`;
  }

  /* ── Filter + search ── */
  function matches(p) {
    const catOk = activeCategory === 'All' || p.category === activeCategory;
    if (!catOk) return false;
    if (!searchQuery) return true;
    return [p.name, p.summary, ...p.capabilities]
      .join(' ').toLowerCase().includes(searchQuery);
  }

  /* ── Render ── */
  function render() {
    const visible = products.filter(matches);
    gridEl.replaceChildren(...visible.map(makeCard));
    gridEl.setAttribute('aria-busy', 'false');
    emptyEl.hidden = visible.length > 0;
    countEl.textContent = `${visible.length} product${visible.length !== 1 ? 's' : ''}`;
    updateBar();
  }

  /* ── Events ── */
  heroSearch.addEventListener('input', () => {
    searchQuery = heroSearch.value.trim().toLowerCase();
    render();
  });

  exploreBtn.addEventListener('click', () => {
    searchQuery = heroSearch.value.trim().toLowerCase();
    render();
    const catalog = document.getElementById('catalog');
    if (catalog) {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      catalog.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    }
  });

  heroSearch.addEventListener('keydown', e => {
    if (e.key === 'Enter') exploreBtn.click();
  });

  clearBtn?.addEventListener('click', () => {
    heroSearch.value = '';
    searchQuery = '';
    activeCategory = 'All';
    filtersEl.querySelectorAll('.as-filter-pill').forEach(b =>
      b.setAttribute('aria-pressed', String(b.textContent === 'All'))
    );
    render();
    heroSearch.focus();
  });

  /* ── Init ── */
  buildFilters();
  render();

})();
