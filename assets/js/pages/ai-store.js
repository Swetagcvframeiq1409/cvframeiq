(() => {
  'use strict';

  /* ── Product data ── */
  const allProducts = Array.isArray(window.AI_PRODUCTS) ? window.AI_PRODUCTS : [];
  const products = allProducts.filter(p => p.status !== 'demo scene only');

  /* ── Illustration data (product slug → config) ── */
  const ILLUS = {
    'traffic-violation-detection-system': {
      cssVar: '--as-box-traffic',
      label: 'no helmet',
      category: 'Traffic',
      scene: 'M10 160H310M30 176h40M130 176h40M230 176h40M120 130a20 20 0 1 0 .1 0M200 130a20 20 0 1 0 .1 0M120 150l30-35h30l20 35M160 115l-8-40M152 75l28 20M152 55a11 11 0 1 0 .1 0',
      box:   'M128 36h48v36h-48z'
    },
    'ppe-compliance-monitor': {
      cssVar: '--as-box-ppe',
      label: 'helmet · vest',
      category: 'Safety',
      scene: 'M160 66a14 14 0 1 0 .1 0M135 160v-55q25-22 50 0v55M135 115l-22 32M185 115l22 32M144 62q16-28 32 0zM148 98l12 40 12-40',
      box:   'M132 28h56v44h-56zM130 92h60v54h-60z'
    },
    'retail-analytics-system': {
      cssVar: '--as-box-retail',
      label: 'in / out',
      category: 'Retail',
      scene: 'M30 40h70v30H30zM220 40h70v30h-70zM30 110h70v30H30zM220 110h70v30h-70zM130 60a10 10 0 1 0 .1 0M118 110q12-42 24 0M180 90a10 10 0 1 0 .1 0M168 140q12-42 24 0',
      box:   'M110 50h40v66h-40zM160 80h40v66h-40z'
    },
    'restricted-zone-intrusion-alert': {
      cssVar: '--as-box-zone',
      label: 'in restricted zone',
      category: 'Safety',
      scene: 'M20 160H300M70 160l40-80h120l50 80M185 70a10 10 0 1 0 .1 0M185 90v35M185 125l-14 28M185 125l14 28M170 105h30',
      box:   'M157 52h56v110h-56z'
    },
    'product-defect-detection': {
      cssVar: '--as-box-defect',
      label: 'defect',
      category: 'Industry',
      scene: 'M70 45h180v100H70zM90 65h40v25H90zM190 110h40v20h-40zM90 120h50M140 65h35v35M200 65h30M95 45v-12M130 45v-12M165 45v-12M200 45v-12',
      box:   'M152 92h38v34h-38zM163 102l16 14'
    },
    'patient-fall-detection': {
      cssVar: '--as-box-fall',
      label: 'fall',
      category: 'Health',
      scene: 'M20 150H300M90 130a13 13 0 1 0 .1 0M103 137l55 6M158 143l40-22 30 27M158 143l45 5 42 0M120 139l15-30M40 150V90h40',
      box:   'M70 100h185v58H70z'
    },
    'crop-disease-detection': {
      cssVar: '--as-box-crop',
      label: 'leaf spot',
      category: 'Agriculture',
      scene: 'M70 100q70-85 180-20q-70 85-180 20zM70 100q90-12 180-20M120 93l20-25M160 89l25-24M135 93l25 24M180 86l30 18',
      box:   'M150 98h34v26h-34zM196 62h28v22h-28z'
    },
    'shelf-stock-monitoring': {
      cssVar: '--as-box-shelf',
      label: 'empty shelf',
      category: 'Retail',
      scene: 'M40 30v135M280 30v135M40 75h240M40 125h240M55 45h22v30H55zM85 40h22v35H85zM115 50h22v25h-22zM55 95h22v30H55zM85 95h22v30H85zM225 95h22v30h-22zM255 100h18v25h-18z',
      box:   'M130 86h80v39h-80z'
    }
  };

  /* Read a CSS variable from the page element */
  const pageEl = document.querySelector('.ais-page');
  function cssVar(name) {
    return getComputedStyle(pageEl).getPropertyValue(name).trim();
  }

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

  /* ── Build detection label chip (replaces SVG illustration) ── */
  function buildIllus(product) {
    const cfg = ILLUS[product.slug];
    const wrap = document.createElement('div');
    wrap.className = 'as-card-illus';

    if (cfg) {
      const boxColor = cssVar(cfg.cssVar);

      // Category badge top-left
      const badge = document.createElement('span');
      badge.className = 'as-illus-badge';
      badge.style.color = boxColor;
      badge.textContent = cfg.category;
      wrap.appendChild(badge);

      // Centred detection label
      const lbl = document.createElement('span');
      lbl.className = 'as-illus-label as-illus-label--center';
      lbl.style.setProperty('--lbl-color', boxColor);
      lbl.textContent = cfg.label;
      wrap.appendChild(lbl);
    }

    return wrap;
  }

  /* ── Build card ── */
  function makeCard(product) {
    const article = document.createElement('article');
    article.className = 'as-card';

    // Illustration
    article.appendChild(buildIllus(product));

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

  /* Re-render SVG colours when theme toggles */
  new MutationObserver(() => render()).observe(
    document.documentElement,
    { attributes: true, attributeFilter: ['data-theme'] }
  );
})();
