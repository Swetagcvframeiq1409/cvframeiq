(() => {
  'use strict';

  const products = [
    {
      name: 'AI Vision Pro Camera',
      category: 'Vision Systems',
      description: 'Read codes and inspect parts',
      price: 10700,
      inStock: true
    },
    {
      name: 'NVIDIA Jetson Kit',
      category: 'Processing Units',
      description: 'Run AI models at the machine',
      price: 14000,
      inStock: true
    },
    {
      name: 'Industrial CV Camera',
      category: 'Vision Systems',
      description: 'Inspect parts on a line',
      price: 9000,
      inStock: true
    },
    {
      name: 'Edge AI Processor X1',
      category: 'Processing Units',
      description: 'Run several camera feeds',
      price: 24800,
      inStock: true
    },
    {
      name: 'Multi-Sensor Array Kit',
      category: 'Sensor Kits',
      description: 'Combine readings from several sensors',
      price: 16500,
      inStock: false
    },
    {
      name: 'Raspberry Pi AI Dev Board',
      category: 'Development Boards',
      description: 'Build a first prototype',
      price: 20650,
      inStock: true
    }
  ];

  const root = document.querySelector('#main-content.gs-page');
  if (!root) throw new Error('Gear Store page root is missing.');

  const required = (selector) => {
    const element = root.querySelector(selector);
    if (!element) throw new Error(`Gear Store element is missing: ${selector}`);
    return element;
  };

  const searchInput = required('#gs-search');
  const mobileSearchInput = required('#gs-search-mobile');
  const sidebar = required('.gs-sidebar');
  const filterToggle = required('#gs-filter-toggle');
  const activeFilterCount = required('#gs-active-filter-count');
  const categoryHost = required('#gs-categories');
  const stockInput = required('#gs-in-stock');
  const sortSelect = required('#gs-sort');
  const categoryTitle = required('#gs-category-title');
  const resultCount = required('#gs-result-count');
  const productGrid = required('#gs-product-grid');
  const emptyState = required('#gs-empty');
  const resetButton = required('#gs-reset');
  const categories = [...new Set(products.map((product) => product.category))];

  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);

  const categorySlug = (category) => category.toLocaleLowerCase().replace(/\s+/g, '-');
  const formatPrice = (price) => `₹${price.toLocaleString('en-IN')}`;
  const categorySelection = () => categoryHost.querySelector('input[name="gs-category"]:checked')?.value || 'all';
  const priceSelection = () => root.querySelector('input[name="gs-price"]:checked')?.value || 'any';
  const activeFilters = () => Number(categorySelection() !== 'all')
    + Number(priceSelection() !== 'any')
    + Number(stockInput.checked);

  const requestedCategory = new URLSearchParams(window.location.search).get('cat');
  const initialCategory = categories.find((category) => categorySlug(category) === requestedCategory);
  const categoryOptions = [
    `<label class="gs-choice"><input type="radio" name="gs-category" value="all" checked /><span>All Products</span><span class="gs-choice__count" data-category-count="all"></span></label>`,
    ...categories.map((category) => `<label class="gs-choice"><input type="radio" name="gs-category" value="${escapeHtml(category)}"${category === initialCategory ? ' checked' : ''} /><span>${escapeHtml(category)}</span><span class="gs-choice__count" data-category-count="${escapeHtml(category)}"></span></label>`)
  ];
  if (initialCategory) categoryOptions[0] = categoryOptions[0].replace(' checked', '');
  categoryHost.innerHTML = categoryOptions.join('');

  const matchesPrice = (product, range) => {
    if (range === 'under-10000') return product.price < 10000;
    if (range === '10000-20000') return product.price >= 10000 && product.price <= 20000;
    if (range === 'above-20000') return product.price > 20000;
    return true;
  };

  const matchesBaseFilters = (product) => {
    const query = (mobileSearchInput.value || searchInput.value).trim().toLocaleLowerCase();
    const searchableText = `${product.name} ${product.category} ${product.description}`.toLocaleLowerCase();
    return (!query || searchableText.includes(query))
      && matchesPrice(product, priceSelection())
      && (!stockInput.checked || product.inStock);
  };

  const productCard = (product) => {
    const message = encodeURIComponent(`Hello FrameIQ, I am interested in the ${product.name}`);
    const buttonLabel = product.inStock ? 'Enquire now' : 'Out of stock, ask us';
    const buttonClass = product.inStock ? 'gs-button--primary' : 'gs-button--outline';
    const imageHtml = product.image
      ? `<div class="gs-product-card__media"><img src="${escapeHtml(product.image)}" alt="" loading="lazy" /></div>`
      : '';
    return `
      <article class="gs-product-card">
        ${imageHtml}
        <div class="gs-product-card__body">
          <p class="gs-product-card__category">${escapeHtml(product.category)}</p>
          <h3>${escapeHtml(product.name)}</h3>
          <p class="gs-product-card__description">${escapeHtml(product.description)}</p>
          <p class="gs-product-card__price">${formatPrice(product.price)}</p>
          <a class="gs-button ${buttonClass} gs-product-card__button" href="https://wa.me/919423149303?text=${message}" target="_blank" rel="noopener noreferrer">${buttonLabel}</a>
        </div>
      </article>
    `;
  };

  const render = () => {
    const baseMatches = products.filter(matchesBaseFilters);
    const selectedCategory = categorySelection();
    const visibleProducts = baseMatches.filter((product) => selectedCategory === 'all' || product.category === selectedCategory);
    const sortedProducts = [...visibleProducts];

    if (sortSelect.value === 'price-asc') sortedProducts.sort((first, second) => first.price - second.price);
    if (sortSelect.value === 'price-desc') sortedProducts.sort((first, second) => second.price - first.price);

    categoryTitle.textContent = selectedCategory === 'all' ? 'All Products' : selectedCategory;
    categoryHost.querySelectorAll('[data-category-count]').forEach((count) => {
      const category = count.dataset.categoryCount;
      count.textContent = String(category === 'all'
        ? baseMatches.length
        : baseMatches.filter((product) => product.category === category).length);
    });

    productGrid.innerHTML = sortedProducts.map(productCard).join('');
    productGrid.hidden = sortedProducts.length === 0;
    emptyState.hidden = sortedProducts.length !== 0;
    resultCount.textContent = `${sortedProducts.length} ${sortedProducts.length === 1 ? 'product' : 'products'}`;
    activeFilterCount.textContent = String(activeFilters());
  };

  categoryHost.addEventListener('change', render);
  root.querySelectorAll('input[name="gs-price"]').forEach((input) => input.addEventListener('change', render));
  searchInput.addEventListener('input', () => {
    mobileSearchInput.value = searchInput.value;
    render();
  });
  mobileSearchInput.addEventListener('input', () => {
    searchInput.value = mobileSearchInput.value;
    render();
  });
  stockInput.addEventListener('change', render);
  sortSelect.addEventListener('change', render);
  filterToggle.addEventListener('click', () => {
    const isOpen = filterToggle.getAttribute('aria-expanded') === 'true';
    filterToggle.setAttribute('aria-expanded', String(!isOpen));
    sidebar.classList.toggle('is-open', !isOpen);
  });
  resetButton.addEventListener('click', () => {
    searchInput.value = '';
    mobileSearchInput.value = '';
    categoryHost.querySelector('input[value="all"]').checked = true;
    root.querySelector('input[name="gs-price"][value="any"]').checked = true;
    stockInput.checked = false;
    sortSelect.value = 'featured';
    render();
  });

  render();
})();
