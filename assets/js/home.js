(function () {
  'use strict';
  /* â”€â”€ Hero entrance â”€â”€ */
  var heroSection = document.querySelector('.home-hero');
  if (heroSection) {
    /* add class after paint so CSS transition fires */
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { heroSection.classList.add('hero-js-ready'); });
    });
  }

  /* â”€â”€ Hero count-up (fires when stats strip enters viewport) â”€â”€ */
  var heroImage = document.querySelector('.hero-img-main[data-src]');
  var heroImageQuery = window.matchMedia('(min-width: 768px)');
  function loadHeroImage(event) {
    if (!heroImage || !heroImage.dataset.src || !event.matches || heroImage.getAttribute('src')) return;
    heroImage.src = heroImage.dataset.src;
    heroImage.removeAttribute('data-src');
  }
  loadHeroImage(heroImageQuery);
  if (heroImageQuery.addEventListener) heroImageQuery.addEventListener('change', loadHeroImage);
  else heroImageQuery.addListener(loadHeroImage);

  /* ── live results and FAQ ── */
  var carryoverHome = window.LIVE_CARRYOVER && window.LIVE_CARRYOVER.home;
  var homeResultsGrid = document.getElementById('homeResultsGrid');
  var homeFaqList = document.getElementById('homeFaqList');
  if (carryoverHome && homeResultsGrid && Array.isArray(carryoverHome.impactStats)) {
    carryoverHome.impactStats.slice(0, 4).forEach(function (stat) {
      if (!stat || !stat.value || !stat.label) return;
      var card = document.createElement('article');
      card.className = 'home-results-card';
      var value = document.createElement('strong');
      value.className = 'home-results-card__value';
      value.textContent = stat.value === '2 3 wk' ? '2–3 wk' : stat.value;
      var label = document.createElement('span');
      label.className = 'home-results-card__label';
      label.textContent = stat.label;
      card.append(value, label);
      homeResultsGrid.appendChild(card);
    });
  }
  if (carryoverHome && homeFaqList && Array.isArray(carryoverHome.faq)) {
    carryoverHome.faq.filter(function (item) {
      return item && typeof item.question === 'string' && typeof item.answer === 'string';
    }).forEach(function (item, index) {
      var entry = document.createElement('div');
      entry.className = 'home-faq__item';
      var heading = document.createElement('h3');
      var trigger = document.createElement('button');
      trigger.className = 'home-faq__trigger';
      trigger.type = 'button';
      trigger.id = 'home-faq-question-' + index;
      trigger.setAttribute('aria-expanded', 'false');
      trigger.setAttribute('aria-controls', 'home-faq-answer-' + index);
      var question = document.createElement('span');
      question.textContent = item.question;
      var icon = document.createElement('i');
      icon.className = 'bi bi-plus-lg';
      icon.setAttribute('aria-hidden', 'true');
      trigger.append(question, icon);
      heading.appendChild(trigger);

      var panel = document.createElement('div');
      panel.className = 'home-faq__panel';
      panel.id = 'home-faq-answer-' + index;
      panel.setAttribute('role', 'region');
      panel.setAttribute('aria-labelledby', trigger.id);
      panel.setAttribute('aria-hidden', 'true');
      panel.inert = true;
      var panelInner = document.createElement('div');
      panelInner.className = 'home-faq__panel-inner';
      var answer = document.createElement('p');
      answer.textContent = item.answer;
      panelInner.appendChild(answer);
      panel.appendChild(panelInner);
      entry.append(heading, panel);
      homeFaqList.appendChild(entry);
    });
    homeFaqList.addEventListener('click', function (event) {
      var selected = event.target.closest('.home-faq__trigger');
      if (!selected) return;
      var shouldOpen = selected.getAttribute('aria-expanded') !== 'true';
      homeFaqList.querySelectorAll('.home-faq__trigger').forEach(function (trigger) {
        var open = trigger === selected && shouldOpen;
        var panel = document.getElementById(trigger.getAttribute('aria-controls'));
        var icon = trigger.querySelector('i');
        trigger.setAttribute('aria-expanded', String(open));
        if (icon) icon.className = open ? 'bi bi-x-lg' : 'bi bi-plus-lg';
        if (panel) {
          panel.setAttribute('aria-hidden', String(!open));
          panel.inert = !open;
        }
      });
    });
  }

  var heroStats = document.querySelector('.hero-stats');
  if (heroStats && 'IntersectionObserver' in window) {
    var heroCountObs = new IntersectionObserver(function (entries, obs) {
      if (!entries[0].isIntersecting) return;
      obs.disconnect();
      heroStats.querySelectorAll('.hero-count').forEach(function (el) {
        var end = Number(el.dataset.count);
        var dec = Number(el.dataset.decimals || 0);
        var t0 = performance.now();
        (function tick(now) {
          var p = Math.min((now - t0) / 1000, 1);
          var eased = 1 - Math.pow(1 - p, 3);
          el.textContent = (end * eased).toFixed(dec);
          if (p < 1) requestAnimationFrame(tick);
        })(t0);
      });
    }, { threshold: 0.4 });
    heroCountObs.observe(heroStats);
  }

  /* â”€â”€ Pointer tilt on image stack (max 3deg, hover only) â”€â”€ */
  var imgStack = document.getElementById('heroImgStack');
  var heroHoverQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
  var heroReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (imgStack && heroHoverQuery.matches) {
    imgStack.addEventListener('mousemove', function (e) {
      if (heroReducedMotion.matches) return;
      var r = imgStack.getBoundingClientRect();
      var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      var dx = (e.clientX - cx) / (r.width / 2);
      var dy = (e.clientY - cy) / (r.height / 2);
      imgStack.style.transform = 'perspective(900px) rotateY(' + (dx * 3) + 'deg) rotateX(' + (-dy * 3) + 'deg)';
    }, { passive: true });
    imgStack.addEventListener('mouseleave', function () {
      imgStack.style.transform = '';
    });
    var clearHeroTilt = function (event) {
      if (event.matches) imgStack.style.transform = '';
    };
    if (heroReducedMotion.addEventListener) {
      heroReducedMotion.addEventListener('change', clearHeroTilt);
    } else {
      heroReducedMotion.addListener(clearHeroTilt);
    }
  }

  /* â”€â”€ "See How It Works" smooth scroll â”€â”€ */
  function redirectProcessLinks(root) {
    var links = [];
    if (root.nodeType === 1 && root.matches('a[href]')) links.push(root);
    if (root.querySelectorAll) links = links.concat(Array.from(root.querySelectorAll('a[href]')));
    links.forEach(function (link) {
      var href = link.getAttribute('href') || '';
      var label = link.textContent.replace(/\s+/g, ' ').trim().toLowerCase();
      var pointsToRemovedSection = /(?:^|\/)index\.html#how-it-works$/i.test(href);
      var isHowWeWorkLink = /^(?:how it works|how we work)$/.test(label) &&
        /(?:^|\/)pages\/how-we-work\.html(?:[?#].*)?$/i.test(href);
      if (pointsToRemovedSection || isHowWeWorkLink) link.setAttribute('href', '#process');
    });
  }
  redirectProcessLinks(document);
  if ('MutationObserver' in window && document.body) {
    var processLinkObserver = new MutationObserver(function (mutations) {
      mutations.forEach(function (mutation) {
        mutation.addedNodes.forEach(redirectProcessLinks);
      });
    });
    processLinkObserver.observe(document.body, { childList: true, subtree: true });
  }

  var howItWorksBtn = document.getElementById('heroHowItWorks');
  if (howItWorksBtn) {
    howItWorksBtn.addEventListener('click', function (e) {
      var target = document.getElementById('process');
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    });
  }

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── helpers ── */
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function sectionP(el) {
    var r = el.getBoundingClientRect();
    return clamp(-r.top / Math.max(1, r.height - window.innerHeight), 0, 1);
  }

  function bindSpotlight(card) {
    card.addEventListener('mousemove', function (event) {
      var rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', (event.clientX - rect.left) + 'px');
      card.style.setProperty('--my', (event.clientY - rect.top) + 'px');
    });
  }

  var techSection = document.querySelector('.home-technologies');
  if (techSection && 'IntersectionObserver' in window) {
    var techCards = Array.from(techSection.querySelectorAll('.home-tech-grid article'));
    var techObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        techObserver.unobserve(entry.target);
      });
    }, { threshold: 0.15 });

    techCards.forEach(function (card, index) {
      card.style.setProperty('--i', index);
      bindSpotlight(card);
      techObserver.observe(card);
    });
    techSection.classList.add('js-ready');
  }

  /* ── focus-areas fa2 reveal + scene animation ── */
  var focusSection = document.getElementById('focus-areas');
  if (focusSection && 'IntersectionObserver' in window) {
    /* Scene animation: pause/resume via is-in-view */
    var sceneObs = new IntersectionObserver(function (entries) {
      focusSection.classList.toggle('fa2-in-view', entries[0].isIntersecting);
    }, { threshold: 0.05 });
    sceneObs.observe(focusSection);

    /* Reveal: header, feature card, more-title, cards (staggered), band */
    if (!reduceMotion) {
      focusSection.classList.add('fa2-reveal-ready');
      var revealItems = Array.from(focusSection.querySelectorAll('[data-fa2-reveal]'));
      var revealObs = new IntersectionObserver(function (entries, obs) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('fa2-visible');
          obs.unobserve(entry.target);
        });
      }, { threshold: 0.1 });
      revealItems.forEach(function (el) { revealObs.observe(el); });
      /* Fallback: ensure visible after 2.5s */
      setTimeout(function () {
        revealItems.forEach(function (el) { el.classList.add('fa2-visible'); });
      }, 2500);
    }
  }

  var processSection = document.querySelector('.home-process');
  var processCards = processSection ? Array.from(processSection.querySelectorAll('.home-process__card')) : [];
  processCards.forEach(bindSpotlight);
  if (processCards.length && 'IntersectionObserver' in window && !reduceMotion) {
    var processObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        processObserver.unobserve(entry.target);
      });
    }, { threshold: 0.1 });
    processCards.forEach(function (card, index) {
      card.style.setProperty('--i', index);
      processObserver.observe(card);
    });
    processSection.classList.add('js-ready');
  }

  /* -- progress bar -- */
  var progressBar = document.querySelector('.home-progress');

  /* ── statement word-reveal ── */
  var statement = document.querySelector('.home-statement');
  var words = [];
  document.querySelectorAll('[data-story-paragraph]').forEach(function (para) {
    var frag = document.createDocumentFragment();
    para.childNodes.forEach(function (node) {
      if (node.nodeType === 3) {
        node.textContent.split(/(\s+)/).forEach(function (part) {
          if (!part || /^\s+$/.test(part)) { frag.append(document.createTextNode(part)); }
          else { var s = document.createElement('span'); s.className = 'home-word'; s.textContent = part; frag.append(s); words.push(s); }
        });
      } else { frag.append(node.cloneNode(true)); }
    });
    para.replaceChildren(frag);
  });

  /* ── pillars ── */
  var pillars = Array.from(document.querySelectorAll('.home-pillar-card'));
  var pillarSection = document.querySelector('.home-pillars');
  var pillarDots = Array.from(document.querySelectorAll('[data-pillar-dot]'));
  var pillarDotList = document.querySelector('.home-pillar-dots');
  var pillarCounter = document.getElementById('pillarCounter');
  var activePillarIndex = -1;

  function setActivePillar(index) {
    if (!pillars.length) return;
    activePillarIndex = clamp(index, 0, pillars.length - 1);
    pillarDots.forEach(function (dot, dotIndex) {
      var isActive = dotIndex === activePillarIndex;
      dot.classList.toggle('is-active', isActive);
      if (isActive) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
    if (pillarCounter) {
      pillarCounter.textContent = String(activePillarIndex + 1).padStart(2, '0') + ' / 04';
    }
  }

  function getActivePillarIndex() {
    if (!pillars.length || !pillarSection) return 0;

    var sectionRect = pillarSection.getBoundingClientRect();
    var header = document.querySelector('.site-header');
    var headerBottom = header ? header.getBoundingClientRect().bottom : 0;
    if (sectionRect.top >= window.innerHeight) return 0;
    if (sectionRect.bottom <= headerBottom) return pillars.length - 1;

    var markerY = Math.max(headerBottom + 12, Math.min(window.innerHeight * 0.42, window.innerHeight - 1));
    var activeIndex = 0;
    var nearestDistance = Infinity;
    pillars.forEach(function (card, index) {
      var rect = card.getBoundingClientRect();
      var distance = markerY < rect.top ? rect.top - markerY : markerY > rect.bottom ? markerY - rect.bottom : 0;
      if (distance === 0 || distance < nearestDistance) {
        activeIndex = index;
        nearestDistance = distance;
      }
    });
    return activeIndex;
  }

  var pillarUpdateQueued = false;
  function schedulePillarUpdate() {
    if (pillarUpdateQueued) return;
    pillarUpdateQueued = true;
    requestAnimationFrame(function () {
      pillarUpdateQueued = false;
      setActivePillar(getActivePillarIndex());
    });
  }

  window.addEventListener('scroll', schedulePillarUpdate, { passive: true });
  window.addEventListener('resize', schedulePillarUpdate);
  schedulePillarUpdate();

  /* ── single rAF scroll loop ── */
  var ticking = false;
  function onScroll() {
    if (!ticking) { requestAnimationFrame(tick); ticking = true; }
  }
  function tick() {
    ticking = false;
    var scrollTop = window.scrollY || 0;
    var scrollable = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

    /* progress bar */
    if (progressBar) progressBar.style.transform = 'scaleX(' + clamp(scrollTop / scrollable, 0, 1) + ')';

    /* statement words */
    if (statement && !reduceMotion) {
      var p = sectionP(statement);
      words.forEach(function (w, i) {
        w.style.opacity = clamp((p * words.length - i) / 1.5, 0.68, 1).toFixed(2);
      });
    }


  }

  if (!reduceMotion) {
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', tick);
    tick();
  }

  /* Dot clicks intentionally scroll only in response to a direct user action. */
  if (pillarDotList) {
    pillarDotList.addEventListener('click', function (event) {
      var clickedDot = event.target.closest('[data-pillar-dot]');
      if (!clickedDot) return;

      var index = pillarDots.indexOf(clickedDot);
      if (event.detail > 0) {
        var listLeft = pillarDotList.getBoundingClientRect().left;
        var nearestDistance = Infinity;
        pillarDots.forEach(function (dot, dotIndex) {
          var visualLeft = listLeft + dotIndex * 16 + (activePillarIndex < dotIndex ? 16 : 0);
          var visualWidth = dotIndex === activePillarIndex ? 24 : 8;
          var distance = Math.abs(event.clientX - (visualLeft + visualWidth / 2));
          if (distance < nearestDistance) {
            nearestDistance = distance;
            if (distance <= 16) index = dotIndex;
          }
        });
        if (pillarDots[index] !== clickedDot) pillarDots[index].focus({ preventScroll: true });
      }

      if (pillars[index]) {
        pillars[index].scrollIntoView({
          behavior: reduceMotion ? 'auto' : 'smooth',
          block: 'start'
        });
      }
    });
  }

  /* ── reveal ── */
  var reveals = Array.from(document.querySelectorAll('[data-reveal]'));
  if ('IntersectionObserver' in window && !reduceMotion) {
    document.documentElement.classList.add('js-reveal');
    var revealObs = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-visible');
        obs.unobserve(e.target);
      });
    }, { threshold: 0.12 });
    reveals.forEach(function (el) { revealObs.observe(el); });
  }
  setTimeout(function () { reveals.forEach(function (el) { el.classList.add('is-visible'); }); }, 2500);

  /* ── count-up ── */
  if ('IntersectionObserver' in window && !reduceMotion) {
    var countObs = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target;
        var end = Number(el.dataset.count);
        var suffix = el.dataset.suffix || '';
        var dec = String(end).split('.')[1];
        var t0 = performance.now();
        (function count(now) {
          var pv = clamp((now - t0) / 900, 0, 1);
          el.textContent = (end * (1 - Math.pow(1 - pv, 3))).toFixed(dec ? dec.length : 0) + suffix;
          if (pv < 1) requestAnimationFrame(count);
        })(t0);
        obs.unobserve(el);
      });
    }, { threshold: 0.4 });
    document.querySelectorAll('[data-count]').forEach(function (el) { countObs.observe(el); });
  }

  /* ── blog cards ── */
  var blogGrid = document.getElementById('homeBlogGrid');
  if (blogGrid) {
    /* primary source: live carryover articles (always confirmed) */
    var carryoverBlog = window.LIVE_CARRYOVER && window.LIVE_CARRYOVER.blog && window.LIVE_CARRYOVER.blog.articles;
    var blogIcons = ['bi-cpu', 'bi-tree', 'bi-cloud'];
    var displayed = [];
    if (carryoverBlog && carryoverBlog.length) {
      displayed = carryoverBlog.slice(0, 3).map(function (a) {
        return { title: a.title, category: a.category, readTime: a.readTime, slug: a.slug };
      });
    } else {
      /* fallback: blog-posts.js entries with confirmed body blocks only */
      displayed = (window.FRAMEIQ_BLOG_POSTS || []).filter(function (post) {
        return post.body && post.body.some(function (block) { return block && block.confirmed === true; });
      }).slice(0, 3);
    }
    if (displayed.length === 0) {
      var bandEl = blogGrid.closest('.home-band');
      if (bandEl) bandEl.setAttribute('hidden', '');
      return;
    }
    blogGrid.innerHTML = displayed.map(function (post, i) {
      var href = post.slug ? 'pages/blog-article.html?slug=' + post.slug : 'pages/blog.html';
      var blogImages = {
        'revolutionizing-traffic-management-with-ai': {
          src: 'assets/img/revolutiontraffic.webp',
          alt: 'Traffic cameras overlooking a city flyover at dusk',
          position: '50% 45%'
        },
        'edge-vs-cloud-video-analytic': {
          src: 'assets/img/edge-and-cloudai.webp',
          alt: 'An edge camera and server connected to cloud computing',
          position: '70% 12%'
        },
        'ai-in-agriculture': {
          src: 'assets/img/agricultureai.webp',
          alt: 'A drone surveying crops across a field at sunset',
          position: '50% 25%'
        }
      };
      var image = blogImages[post.slug];
      var art = image
        ? '<img class="home-blog-card__image" src="' + image.src + '" width="1600" height="1000" loading="lazy" alt="' + image.alt + '" style="object-position:' + image.position + ';transform-origin:' + image.position + '">'
        : '<i class="bi ' + (blogIcons[i] || 'bi-cpu') + '" aria-hidden="true"></i>';
      return '<article class="home-blog-card" style="--i:' + i + '">' +
        '<div class="home-blog-card__art">' + art + '</div>' +
        '<div class="home-blog-card__body">' +
        '<div class="home-blog-card__tag">' + (post.category || 'Engineering') + '</div>' +
        '<div class="home-blog-card__title">' + post.title + '</div>' +
        '<div class="home-blog-card__footer">' +
        '<a class="home-blog-card__read" href="' + href + '">Read article <i class="bi bi-arrow-up-right" aria-hidden="true"></i></a>' +
        '<span class="home-blog-card__meta">' + (post.readTime || '') + '</span>' +
        '</div></div></article>';
    }).join('');

    /* reveal: fade+slide on viewport entry, staggered by --i */
    var blogBand = blogGrid.closest('.home-blog-band');
    var blogCards = Array.from(blogGrid.querySelectorAll('.home-blog-card'));
    var prefersMotion = window.matchMedia('(prefers-reduced-motion: no-preference)').matches;
    if (blogBand && blogCards.length && 'IntersectionObserver' in window) {
      if (prefersMotion) {
        /* hide cards until observed; js-ready triggers CSS opacity:0 */
        blogBand.classList.add('js-ready');
      }
      var blogObs = new IntersectionObserver(function (entries, obs) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        });
      }, { threshold: 0.15 });
      blogCards.forEach(function (card) { blogObs.observe(card); });
    }
  }

  var pendingCopy = 'Coming soon';
  var carriedHome = window.LIVE_CARRYOVER && window.LIVE_CARRYOVER.home;
  var resultsIntro = document.getElementById('home-results-intro');
  if (resultsIntro) resultsIntro.textContent = carriedHome && carriedHome.testimonialIntro
    ? carriedHome.testimonialIntro.text
    : pendingCopy;

  var resultsTrack = document.getElementById('home-results-track');
  var resultsCarousel = document.getElementById('home-results-carousel');
  var resultsDots = document.getElementById('home-results-dots');
  if (resultsTrack && resultsCarousel && resultsDots) {
    var carriedTestimonials = carriedHome && Array.isArray(carriedHome.testimonials)
      ? carriedHome.testimonials
      : [];
    var sectors = [
      { tag: 'MANUFACTURING', key: 'MANUFACTURING' },
      { tag: 'AGRICULTURE', key: 'AGRICULTURE' },
      { tag: 'RETAIL', key: 'RETAIL' },
      { tag: 'SMART CITY', key: 'SMART CITY' }
    ];
    sectors.forEach(function (sector) {
      var testimonial = carriedTestimonials.find(function (item) {
        return item.sector === sector.key;
      });
      var role = testimonial && testimonial.role ? testimonial.role : pendingCopy;
      var company = pendingCopy;
      if (sector.key === 'MANUFACTURING' && testimonial && role.indexOf(' · ') !== -1) {
        var roleParts = role.split(' · ');
        role = roleParts.shift();
        company = roleParts.join(' · ') || pendingCopy;
      }

      var slide = document.createElement('article');
      slide.className = 'home-results-slide';
      slide.setAttribute('data-reveal', '');
      var tag = document.createElement('span');
      tag.className = 'home-results-slide__sector';
      tag.textContent = sector.tag;
      var quote = document.createElement('blockquote');
      quote.textContent = testimonial && testimonial.quote ? testimonial.quote : pendingCopy;
      var person = document.createElement('div');
      person.className = 'home-results-slide__person';
      var name = document.createElement('div');
      name.className = 'home-results-slide__name';
      name.textContent = testimonial && testimonial.name ? testimonial.name : pendingCopy;
      var roleText = document.createElement('div');
      roleText.className = 'home-results-slide__role';
      roleText.textContent = role;
      var companyText = document.createElement('div');
      companyText.className = 'home-results-slide__company';
      companyText.textContent = company;
      person.append(name, roleText, companyText);
      slide.append(tag, quote, person);
      resultsTrack.appendChild(slide);
    });

    var resultSlides = Array.from(resultsTrack.children);
    var currentResultsPage = 0;
    var resultsPageSize = 1;
    var swipeStartX = null;

    function renderResultsCarousel() {
      resultsPageSize = window.innerWidth < 768 ? 1 : 2;
      var pageCount = Math.ceil(resultSlides.length / resultsPageSize);
      currentResultsPage = Math.min(currentResultsPage, pageCount - 1);
      var offset = currentResultsPage * resultsPageSize;
      var firstSlide = resultSlides[offset];
      var slideWidth = firstSlide ? firstSlide.getBoundingClientRect().width : 0;
      var gap = parseFloat(window.getComputedStyle(resultsTrack).gap) || 0;
      resultsTrack.style.transform = 'translateX(-' + ((slideWidth + gap) * offset) + 'px)';
      resultSlides.forEach(function (slide, index) {
        var visible = index >= offset && index < offset + resultsPageSize;
        slide.setAttribute('aria-hidden', String(!visible));
        slide.inert = !visible;
      });
      resultsDots.replaceChildren();
      for (var pageIndex = 0; pageIndex < pageCount; pageIndex += 1) {
        var dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'home-results-dot' + (pageIndex === currentResultsPage ? ' is-active' : '');
        dot.setAttribute('aria-label', 'Show client result ' + (pageIndex + 1));
        if (pageIndex === currentResultsPage) dot.setAttribute('aria-current', 'true');
        dot.addEventListener('click', function (targetPage) {
          return function () {
            currentResultsPage = targetPage;
            renderResultsCarousel();
          };
        }(pageIndex));
        resultsDots.appendChild(dot);
      }
    }

    function moveResults(direction) {
      var pageCount = Math.ceil(resultSlides.length / resultsPageSize);
      currentResultsPage = (currentResultsPage + direction + pageCount) % pageCount;
      renderResultsCarousel();
    }

    document.querySelector('[data-results-prev]')?.addEventListener('click', function () { moveResults(-1); });
    document.querySelector('[data-results-next]')?.addEventListener('click', function () { moveResults(1); });
    resultsCarousel.addEventListener('keydown', function (event) {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      moveResults(event.key === 'ArrowRight' ? 1 : -1);
    });
    resultsCarousel.addEventListener('pointerdown', function (event) {
      swipeStartX = event.clientX;
    }, { passive: true });
    resultsCarousel.addEventListener('pointerup', function (event) {
      if (swipeStartX === null) return;
      var distance = event.clientX - swipeStartX;
      swipeStartX = null;
      if (Math.abs(distance) > 40) moveResults(distance < 0 ? 1 : -1);
    }, { passive: true });
    resultsCarousel.addEventListener('pointercancel', function () { swipeStartX = null; });
    window.addEventListener('resize', renderResultsCarousel, { passive: true });
    renderResultsCarousel();

    if ('IntersectionObserver' in window && !reduceMotion) {
      var resultRevealObserver = new IntersectionObserver(function (entries, observer) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      }, { threshold: 0.12 });
      resultsTrack.querySelectorAll('[data-reveal]').forEach(function (element) {
        resultRevealObserver.observe(element);
      });
    } else {
      resultsTrack.querySelectorAll('[data-reveal]').forEach(function (element) {
        element.classList.add('is-visible');
      });
    }
  }

  var resultStatCards = Array.from(document.querySelectorAll('.home-results-stat'));
  if (resultStatCards.length && 'IntersectionObserver' in window && !reduceMotion) {
    var resultCountObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var value = entry.target.querySelector('.home-results-stat__value');
        if (value) {
          var range = value.dataset.resultRange;
          var target = Number(value.dataset.resultCount);
          var decimals = Number(value.dataset.resultDecimals || 0);
          var suffix = value.dataset.resultSuffix || '';
          var start = performance.now();
          function updateResultCount(now) {
            var progress = Math.min((now - start) / 1200, 1);
            var eased = 1 - Math.pow(1 - progress, 3);
            if (range) {
              var rangeParts = range.split(',').map(Number);
              value.textContent = Math.round(rangeParts[0] * eased) + '–' +
                Math.round(rangeParts[1] * eased) + ' wk';
            } else {
              value.textContent = (target * eased).toFixed(decimals) + suffix;
            }
            if (progress < 1) window.requestAnimationFrame(updateResultCount);
          }
          window.requestAnimationFrame(updateResultCount);
        }
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.35 });
    resultStatCards.forEach(function (card) { resultCountObserver.observe(card); });
  }

  var faqHost = document.getElementById('home-faq-list');
  var carriedFaq = carriedHome && Array.isArray(carriedHome.faq) ? carriedHome.faq : [];
  if (faqHost) {
    Array.from({ length: 8 }).forEach(function (_, index) {
      var itemData = carriedFaq[index];
      var questionId = 'home-faq-question-' + index;
      var answerId = 'home-faq-answer-' + index;
      var item = document.createElement('article');
      item.className = 'home-faq-item is-visible' + (index === 0 ? ' is-open' : '');
      item.setAttribute('data-reveal', '');
      item.style.setProperty('--i', index);
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'home-faq-question';
      button.id = questionId;
      button.setAttribute('aria-expanded', String(index === 0));
      button.setAttribute('aria-controls', answerId);
      var question = document.createElement('span');
      question.textContent = itemData && itemData.question ? itemData.question : pendingCopy;
      var icon = document.createElement('i');
      icon.className = index === 0 ? 'bi bi-x-lg' : 'bi bi-plus-lg';
      icon.setAttribute('aria-hidden', 'true');
      button.append(question, icon);
      var panel = document.createElement('div');
      panel.className = 'home-faq-answer';
      panel.id = answerId;
      panel.setAttribute('role', 'region');
      panel.setAttribute('aria-labelledby', questionId);
      var answer = document.createElement('p');
      answer.textContent = itemData && itemData.answer ? itemData.answer : pendingCopy;
      panel.appendChild(answer);
      panel.setAttribute('aria-hidden', String(index !== 0));
      panel.inert = index !== 0;
      if (index === 0) panel.style.maxHeight = 'none';
      else {
        panel.style.maxHeight = '0px';
      }
      button.addEventListener('click', function () {
        var open = item.classList.contains('is-open');
        if (open) {
          item.classList.remove('is-open');
          button.setAttribute('aria-expanded', 'false');
          panel.setAttribute('aria-hidden', 'true');
          panel.inert = true;
          panel.style.maxHeight = '0px';
          var openIcon = button.querySelector('i');
          if (openIcon) openIcon.className = 'bi bi-plus-lg';
          return;
        }
        faqHost.querySelectorAll('.home-faq-item').forEach(function (other) {
          var otherButton = other.querySelector('.home-faq-question');
          var otherPanel = other.querySelector('.home-faq-answer');
          var otherIcon = otherButton && otherButton.querySelector('i');
          other.classList.remove('is-open');
          otherButton.setAttribute('aria-expanded', 'false');
          otherPanel.setAttribute('aria-hidden', 'true');
          otherPanel.inert = true;
          otherPanel.style.maxHeight = '0px';
          if (otherIcon) otherIcon.className = 'bi bi-plus-lg';
        });
        item.classList.add('is-open');
        button.setAttribute('aria-expanded', 'true');
        panel.setAttribute('aria-hidden', 'false');
        panel.inert = false;
        panel.style.maxHeight = answer.scrollHeight + 20 + 'px';
        var selectedIcon = button.querySelector('i');
        if (selectedIcon) selectedIcon.className = 'bi bi-x-lg';
      });
      item.append(button, panel);
      faqHost.appendChild(item);
      if (index === 0) panel.style.maxHeight = answer.scrollHeight + 20 + 'px';
    });
    window.addEventListener('resize', function () {
      var openPanel = faqHost.querySelector('.home-faq-item.is-open .home-faq-answer');
      var openAnswer = openPanel && openPanel.querySelector('p');
      if (openPanel && openAnswer) openPanel.style.maxHeight = openAnswer.scrollHeight + 20 + 'px';
    }, { passive: true });
    if ('IntersectionObserver' in window && !reduceMotion) {
      var faqRevealObserver = new IntersectionObserver(function (entries, observer) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      }, { threshold: 0.12 });
      faqHost.querySelectorAll('[data-reveal]').forEach(function (element) {
        faqRevealObserver.observe(element);
      });
    } else {
      faqHost.querySelectorAll('[data-reveal]').forEach(function (element) {
        element.classList.add('is-visible');
      });
    }
  }

  var homeContactForm = document.getElementById('home-contact-form');
  if (homeContactForm) {
    var contactMessage = document.getElementById('home-contact-message');
    homeContactForm.addEventListener('submit', function (event) {
      event.preventDefault();
      if (!homeContactForm.reportValidity()) return;
      var fields = new FormData(homeContactForm);
      var email = window.SITE_CONTACT && window.SITE_CONTACT.email
        ? window.SITE_CONTACT.email
        : 'official@cvframeiq.com';
      if (String(fields.get('_gotcha') || '').trim()) {
        contactMessage.textContent = 'We could not process this enquiry. Please email ' + email + '.';
        return;
      }
      var messageLines = [
        'Industry: ' + (fields.get('sector') || 'Not selected'),
        'Message: ' + (fields.get('projectDetails') || ''),
        'Name: ' + (fields.get('firstName') || '') + ' ' + (fields.get('lastName') || ''),
        'Work email: ' + (fields.get('workEmail') || ''),
        'Company: ' + (fields.get('company') || 'Not provided')
      ];
      var subject = 'Home page enquiry';
      var mailto = 'mailto:' + email + '?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(messageLines.join('\n'));
      var endpoint = window.FORM_ENDPOINT;
      var submitButton = homeContactForm.querySelector('.home-contact-submit');
      if (!endpoint) {
        contactMessage.textContent = 'Contact form is not connected yet. Click below to send this by email.';
        var emailLink = document.createElement('a');
        emailLink.href = mailto;
        emailLink.textContent = 'Send this by email';
        contactMessage.appendChild(document.createElement('br'));
        contactMessage.appendChild(emailLink);
        return;
      }
      submitButton.disabled = true;
      submitButton.setAttribute('aria-busy', 'true');
      contactMessage.textContent = '';
      fetch(endpoint, { method: 'POST', body: fields, headers: { Accept: 'application/json' } })
        .then(function (response) {
          if (!response.ok) throw new Error('Form endpoint returned ' + response.status);
          contactMessage.textContent = 'Your enquiry has been submitted successfully.';
          homeContactForm.reset();
        })
        .catch(function (error) {
          console.error('Home contact form could not be submitted.', error);
          contactMessage.textContent = 'We could not send your enquiry right now. Please email ' + email + '.';
          var fallbackLink = document.createElement('a');
          fallbackLink.href = mailto;
          fallbackLink.textContent = 'Send this by email';
          contactMessage.appendChild(document.createElement('br'));
          contactMessage.appendChild(fallbackLink);
        })
        .finally(function () {
          submitButton.disabled = false;
          submitButton.removeAttribute('aria-busy');
        });
    });
  }
})();

/* Why FrameIQ carousel */
(function () {
  'use strict';

  var section = document.getElementById('why-frameiq');
  if (!section) return;

  var viewport = section.querySelector('.why-frameiq__viewport');
  var items = Array.prototype.slice.call(viewport.querySelectorAll('.why-frameiq__reason'));
  var dashes = Array.prototype.slice.call(section.querySelectorAll('.why-frameiq__pagination button'));
  var previous = section.querySelector('.why-frameiq__arrow--previous');
  var next = section.querySelector('.why-frameiq__arrow--next');
  var revealTargets = Array.prototype.slice.call(section.querySelectorAll('[data-why-reveal]'));
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var sectionVisible = false;
  var hovered = false;
  var focused = false;
  var manuallyStopped = false;
  var hasCounted = false;
  var pendingCount = false;
  var autoTimer = 0;
  var scrollFrame = 0;
  var countFrame = 0;
  var countStates = [];
  var countLastTime = null;

  function visibleCount() {
    if (window.matchMedia('(min-width: 1000px)').matches) return 3;
    if (window.matchMedia('(min-width: 700px)').matches) return 2;
    return 1;
  }

  function maxStartIndex() {
    return Math.max(0, items.length - visibleCount());
  }

  function clampStartIndex(index) {
    return Math.max(0, Math.min(index, maxStartIndex()));
  }

  function itemLeft(index) {
    var viewportRect = viewport.getBoundingClientRect();
    var itemRect = items[index].getBoundingClientRect();
    return viewport.scrollLeft + itemRect.left - viewportRect.left;
  }

  function currentStartIndex() {
    var nearest = 0;
    var distance = Infinity;
    var viewportLeft = viewport.getBoundingClientRect().left;
    items.forEach(function (item, index) {
      var currentDistance = Math.abs(item.getBoundingClientRect().left - viewportLeft);
      if (currentDistance < distance) {
        nearest = index;
        distance = currentDistance;
      }
    });
    return clampStartIndex(nearest);
  }

  function updateControls() {
    scrollFrame = 0;
    if (!items.length) return;
    var current = currentStartIndex();
    var view = viewport.getBoundingClientRect();
    dashes.forEach(function (dash, index) {
      var item = items[index].getBoundingClientRect();
      var isVisible = item.right > view.left + 1 && item.left < view.right - 1;
      dash.classList.toggle('is-visible', isVisible);
      dash.classList.toggle('is-current', index === current);
      dash.setAttribute('aria-pressed', index === current ? 'true' : 'false');
      if (index === current) dash.setAttribute('aria-current', 'true');
      else dash.removeAttribute('aria-current');
    });
    previous.disabled = current <= 0;
    next.disabled = current >= maxStartIndex();
  }

  function requestControlsUpdate() {
    if (scrollFrame) return;
    scrollFrame = window.requestAnimationFrame(updateControls);
  }

  function stopAutoplayForManualInput() {
    if (manuallyStopped) return;
    manuallyStopped = true;
    window.clearTimeout(autoTimer);
    autoTimer = 0;
  }

  function scrollToIndex(index, manual) {
    if (manual) stopAutoplayForManualInput();
    var target = clampStartIndex(index);
    viewport.scrollTo({
      left: itemLeft(target),
      behavior: reduceMotion.matches ? 'auto' : 'smooth'
    });
  }

  function scheduleAutoplay() {
    window.clearTimeout(autoTimer);
    autoTimer = 0;
    if (!sectionVisible || hovered || focused || manuallyStopped || reduceMotion.matches ||
        document.visibilityState === 'hidden') return;
    autoTimer = window.setTimeout(function () {
      var current = currentStartIndex();
      var target = current >= maxStartIndex() ? 0 : current + 1;
      scrollToIndex(target, false);
      scheduleAutoplay();
    }, 6000);
  }

  function formatCounter(value, progress) {
    return value.replace(/\d+/g, function (digits) {
      return String(Math.round(parseInt(digits, 10) * progress));
    });
  }

  function updateCounters(time) {
    countFrame = 0;
    if (document.visibilityState === 'hidden') {
      countLastTime = null;
      return;
    }
    if (countLastTime === null) countLastTime = time;
    else {
      var elapsed = time - countLastTime;
      countLastTime = time;
      countStates.forEach(function (counter) {
        counter.elapsed += elapsed;
        var progress = Math.min(counter.elapsed / 700, 1);
        var eased = 1 - Math.pow(1 - progress, 3);
        counter.element.textContent = formatCounter(counter.value, eased);
      });
    }
    countStates = countStates.filter(function (counter) {
      if (counter.elapsed < 700) return true;
      counter.element.textContent = counter.value;
      return false;
    });
    if (countStates.length) countFrame = window.requestAnimationFrame(updateCounters);
    else countLastTime = null;
  }

  function beginCounters() {
    if ((hasCounted && !pendingCount) || reduceMotion.matches) return;
    hasCounted = true;
    if (document.visibilityState === 'hidden') {
      pendingCount = true;
      return;
    }
    pendingCount = false;
    countStates = items.map(function (item) {
      var element = item.querySelector('[data-why-count]');
      var value = element && element.getAttribute('data-why-count');
      if (!element || !/\d/.test(value)) return null;
      element.textContent = formatCounter(value, 0);
      return { element: element, value: value, elapsed: 0 };
    }).filter(Boolean);
    if (countStates.length) {
      countLastTime = null;
      countFrame = window.requestAnimationFrame(updateCounters);
    }
  }

  function updatePauseState() {
    var paused = hovered || focused || document.visibilityState === 'hidden';
    if (paused) {
      window.clearTimeout(autoTimer);
      autoTimer = 0;
    } else {
      scheduleAutoplay();
    }
  }

  viewport.addEventListener('scroll', requestControlsUpdate, { passive: true });
  viewport.addEventListener('pointerdown', stopAutoplayForManualInput, { passive: true });
  viewport.addEventListener('touchstart', stopAutoplayForManualInput, { passive: true });
  viewport.addEventListener('wheel', stopAutoplayForManualInput, { passive: true });
  viewport.addEventListener('keydown', function (event) {
    if (event.target !== viewport || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
    event.preventDefault();
    stopAutoplayForManualInput();
    var direction = event.key === 'ArrowRight' ? 1 : -1;
    viewport.scrollBy({
      left: (itemLeft(1) - itemLeft(0)) * direction,
      behavior: reduceMotion.matches ? 'auto' : 'smooth'
    });
  });

  dashes.forEach(function (dash, index) {
    dash.addEventListener('click', function () {
      scrollToIndex(index, true);
    });
  });

  previous.addEventListener('click', function () {
    stopAutoplayForManualInput();
    viewport.scrollBy({
      left: -(itemLeft(1) - itemLeft(0)),
      behavior: reduceMotion.matches ? 'auto' : 'smooth'
    });
  });

  next.addEventListener('click', function () {
    stopAutoplayForManualInput();
    viewport.scrollBy({
      left: itemLeft(1) - itemLeft(0),
      behavior: reduceMotion.matches ? 'auto' : 'smooth'
    });
  });

  section.addEventListener('mouseenter', function () {
    hovered = true;
    updatePauseState();
  });
  section.addEventListener('mouseleave', function () {
    hovered = false;
    updatePauseState();
  });
  section.addEventListener('focusin', function () {
    focused = true;
    updatePauseState();
  });
  section.addEventListener('focusout', function () {
    window.setTimeout(function () {
      focused = section.contains(document.activeElement);
      updatePauseState();
    }, 0);
  });

  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') {
      window.clearTimeout(autoTimer);
      autoTimer = 0;
      if (countFrame) window.cancelAnimationFrame(countFrame);
      countFrame = 0;
      countLastTime = null;
      return;
    }
    if (pendingCount) beginCounters();
    else if (countStates.length && !countFrame) countFrame = window.requestAnimationFrame(updateCounters);
    updatePauseState();
  });

  function onMotionPreferenceChange() {
    if (reduceMotion.matches) {
      window.clearTimeout(autoTimer);
      autoTimer = 0;
      if (countFrame) window.cancelAnimationFrame(countFrame);
      countFrame = 0;
      countLastTime = null;
      countStates.forEach(function (counter) { counter.element.textContent = counter.value; });
      countStates = [];
      pendingCount = false;
      section.classList.remove('is-reveal-ready');
      revealTargets.forEach(function (target) { target.classList.add('is-visible'); });
    } else {
      if (sectionVisible && !hasCounted) beginCounters();
      scheduleAutoplay();
    }
  }
  if (reduceMotion.addEventListener) reduceMotion.addEventListener('change', onMotionPreferenceChange);
  else reduceMotion.addListener(onMotionPreferenceChange);

  window.addEventListener('resize', requestControlsUpdate, { passive: true });
  requestControlsUpdate();

  if ('IntersectionObserver' in window) {
    if (!reduceMotion.matches) {
      section.classList.add('is-reveal-ready');
      revealTargets.forEach(function (target, index) {
        target.style.setProperty('--why-delay', (index * 80) + 'ms');
      });
      var revealObserver = new IntersectionObserver(function (entries, observer) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      }, { threshold: 0.12 });
      revealTargets.forEach(function (target) { revealObserver.observe(target); });
    } else {
      revealTargets.forEach(function (target) { target.classList.add('is-visible'); });
    }

    var sectionObserver = new IntersectionObserver(function (entries) {
      sectionVisible = entries[0].isIntersecting;
      section.classList.toggle('is-in-view', sectionVisible);
      if (sectionVisible) {
        beginCounters();
        scheduleAutoplay();
      } else {
        window.clearTimeout(autoTimer);
        autoTimer = 0;
      }
    }, { threshold: 0 });
    sectionObserver.observe(section);
  } else {
    revealTargets.forEach(function (target) { target.classList.add('is-visible'); });
    var rect = section.getBoundingClientRect();
    sectionVisible = rect.bottom > 0 && rect.top < window.innerHeight;
    if (sectionVisible) {
      beginCounters();
      scheduleAutoplay();
    }
  }
})();
  /* spotlight + reveal for new sections */
  (function () {
    /* spotlight on process and result cards */
    document.querySelectorAll('.home-process__card, .home-results-card').forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        card.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });

    /* reveal observer for new data-reveal blocks */
    if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      var obs = new IntersectionObserver(function (entries, o) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          e.target.classList.add('is-visible');
          o.unobserve(e.target);
        });
      }, { threshold: 0.12 });
      document.querySelectorAll('.home-process__steps[data-reveal], .home-trusted__inner[data-reveal], .home-process__pill[data-reveal]').forEach(function (el) {
        obs.observe(el);
      });
    }
    var updateBackToTop = function () {
      var backToTop = document.querySelector('.back-to-top');
      if (!backToTop) return;
      var mobile = window.matchMedia('(max-width: 767px)').matches;
      backToTop.classList.toggle('is-visible', mobile && window.scrollY > 400);
    };
    window.addEventListener('scroll', updateBackToTop, { passive: true });
    window.addEventListener('resize', updateBackToTop, { passive: true });
    document.addEventListener('DOMContentLoaded', updateBackToTop, { once: true });
    updateBackToTop();
  })();

/* ── CCTV drag-to-reveal console ── */
(function () {
  var con      = document.getElementById('cctvConsole');
  if (!con) return;

  var viewport = document.getElementById('cctvViewport');
  var handle   = document.getElementById('cctvHandle');
  var aiLayer  = document.getElementById('cctvAi');
  var boxWrap  = document.getElementById('cctvBoxes');
  var rawTag   = con.querySelector('.cctv-side-tag--raw');
  var aiTag    = con.querySelector('.cctv-side-tag--ai');
  var tsEl     = document.getElementById('cctvTs');
  var camIdEl  = document.getElementById('cctvCamId');
  var pills    = Array.from(con.querySelectorAll('.cctv-pill'));
  var rm       = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var FALLBACK = [
    {
      id:'factory', label:'Factory', camId:'CAM 01',
      src:'assets/images/factory-inspection.webp',
      alt:'Industrial plant floor with factory machinery, railings, and a clear walkway',
      objectPosition:'50% 50%',
      boxes:[
        {x:42,y:16,w:48,h:54,label:'Machinery',conf:93,color:'#22d3ee'},
        {x:8,y:66,w:78,h:25,label:'Walkway',conf:88,color:'#f59e0b'}
      ]
    },
    {
      id:'agriculture', label:'Agriculture', camId:'CAM 02',
      src:'assets/images/agriculture-field.webp',
      alt:'Crop field monitored by AI vision for disease and pest detection',
      objectPosition:'50% 40%',
      boxes:[
        {x:8, y:30,w:30,h:32,label:'Disease',conf:91,color:'#4ade80'},
        {x:55,y:38,w:28,h:28,label:'Pest',   conf:85,color:'#facc15'}
      ]
    },
    {
      id:'security', label:'Security', camId:'CAM 03',
      src:'assets/images/security-cam.webp',
      alt:'Security surveillance scene monitored by AI vision system',
      objectPosition:'50% 45%',
      boxes:[
        {x:15,y:10,w:24,h:55,label:'Person', conf:99,color:'#f87171'},
        {x:55,y:20,w:22,h:50,label:'Person', conf:96,color:'#fb923c'}
      ]
    }
  ];

  var scenes   = {};
  var activeId = '';
  var activeScene = null;
  var pos      = 50;

  /* timestamp */
  function pad(n){ return String(n).padStart(2,'0'); }
  (function ts(){
    var d = new Date();
    if (tsEl) tsEl.textContent = pad(d.getHours())+':'+pad(d.getMinutes())+':'+pad(d.getSeconds());
    setTimeout(ts, 1000);
  })();

  /* set handle + clip position */
  function setPos(p) {
    pos = Math.max(0, Math.min(100, p));
    var pct = pos.toFixed(1) + '%';
    viewport.style.setProperty('--cctv-pos', pct);
    handle.setAttribute('aria-valuenow', Math.round(pos));
    /* update box visibility: box is on when its center-x% > pos */
    if (boxWrap) {
      Array.from(boxWrap.querySelectorAll('.cctv-box')).forEach(function (box) {
        var cx = parseFloat(box.dataset.cx || 0);
        box.classList.toggle('is-on', cx > pos);
      });
    }
    /* hide RAW tag when pos < 15%, hide AI tag when pos > 85% */
    if (rawTag) rawTag.classList.toggle('is-hidden', pos < 15);
    if (aiTag)  aiTag.classList.toggle('is-hidden',  pos > 85);
  }
  setPos(50);
  window.addEventListener('resize', function () {
    if (window.innerWidth < 760) setPos(50);
    if (activeScene) renderBoxes(activeScene.boxes, activeScene);
  }, { passive: true });

  /* drag */
  var dragging = false;
  handle.addEventListener('pointerdown', function (e) {
    dragging = true;
    handle.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  viewport.addEventListener('pointermove', function (e) {
    if (!dragging) return;
    var r = viewport.getBoundingClientRect();
    setPos(((e.clientX - r.left) / r.width) * 100);
  }, { passive: true });
  viewport.addEventListener('pointerup',     function () { dragging = false; });
  viewport.addEventListener('pointercancel', function () { dragging = false; });

  /* keyboard */
  handle.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft')  { setPos(pos - 5); e.preventDefault(); }
    if (e.key === 'ArrowRight') { setPos(pos + 5); e.preventDefault(); }
    if (e.key === 'Home')       { setPos(0);        e.preventDefault(); }
    if (e.key === 'End')        { setPos(100);      e.preventDefault(); }
  });

  /* render boxes into the overlay */
  function renderBoxes(list, scene) {
    if (!boxWrap) return;
    boxWrap.innerHTML = '';
    var rawImg = document.querySelector('#cctvRaw .cctv-img');
    var frameWidth = viewport.clientWidth;
    var frameHeight = viewport.clientHeight;
    var imageWidth = rawImg ? rawImg.naturalWidth : 0;
    var imageHeight = rawImg ? rawImg.naturalHeight : 0;
    var scale = imageWidth && imageHeight
      ? Math.max(frameWidth / imageWidth, frameHeight / imageHeight)
      : 0;
    var imageRenderWidth = imageWidth * scale;
    var imageRenderHeight = imageHeight * scale;
    var positions = (scene && scene.objectPosition || '50% 50%').split(/\s+/);
    var positionX = parseFloat(positions[0]);
    var positionY = parseFloat(positions[1]);
    if (!isFinite(positionX)) positionX = 50;
    if (!isFinite(positionY)) positionY = 50;
    var offsetX = (frameWidth - imageRenderWidth) * positionX / 100;
    var offsetY = (frameHeight - imageRenderHeight) * positionY / 100;

    (list || []).forEach(function (b) {
      var left = b.x;
      var top = b.y;
      var width = b.w;
      var height = b.h;
      if (scale && frameWidth && frameHeight) {
        left = (offsetX + b.x / 100 * imageRenderWidth) / frameWidth * 100;
        top = (offsetY + b.y / 100 * imageRenderHeight) / frameHeight * 100;
        width = b.w / 100 * imageRenderWidth / frameWidth * 100;
        height = b.h / 100 * imageRenderHeight / frameHeight * 100;
      }
      var cx = left + width / 2;
      var div = document.createElement('div');
      div.className = 'cctv-box' + (b.y < 12 ? ' label-flip' : '');
      div.dataset.cx = cx;
      div.setAttribute('aria-hidden', 'true');
      div.style.cssText =
        '--bx:' + left + '%;--by:' + top + '%;--bw:' + width + '%;--bh:' + height + '%;--bc:' + b.color;
      div.innerHTML = '<span class="cctv-label">' + b.label +
        ' <span class="cctv-conf">' + b.conf + '%</span></span>';
      boxWrap.appendChild(div);
    });
    /* apply current pos immediately */
    setPos(pos);
  }

  /* apply scene to both image layers */
  function applyScene(s) {
    if (!s) return;
    activeScene = s;
    var op = s.objectPosition || '50% 50%';
    var rawImg = document.querySelector('#cctvRaw .cctv-img');
    var aiImg  = document.querySelector('#cctvAi  .cctv-img');
    var refreshBoxes = function () {
      if (activeScene === s) renderBoxes(s.boxes, s);
    };
    if (rawImg) {
      rawImg.style.objectPosition = op;
      rawImg.onload = refreshBoxes;
      rawImg.src = s.src;
    }
    if (aiImg) {
      aiImg.alt = s.alt || '';
      aiImg.style.objectPosition = op;
      aiImg.onload = refreshBoxes;
      aiImg.src = s.src;
    }
    if (camIdEl) camIdEl.textContent = s.camId || 'CAM 01';
    renderBoxes(s.boxes, s);
  }

  /* switch feed with 300ms cross-fade */
  function switchFeed(id) {
    var s = scenes[id];
    if (!s || id === activeId) return;
    activeId = id;
    con.classList.add('is-switching');
    setTimeout(function () {
      applyScene(s);
      con.classList.remove('is-switching');
    }, 150);
    pills.forEach(function (p) { p.classList.toggle('is-active', p.dataset.feed === id); });
  }

  /* lazy-preload on hover/focus */
  function preload(id) {
    var s = scenes[id];
    if (!s || s._pre) return;
    s._pre = true;
    (new Image()).src = s.src;
  }

  pills.forEach(function (p) {
    p.addEventListener('click',      function () { switchFeed(p.dataset.feed); });
    p.addEventListener('mouseenter', function () { preload(p.dataset.feed); });
    p.addEventListener('focus',      function () { preload(p.dataset.feed); });
  });

  /* intro sweep 50 -> 80 -> 35 */
  function introSweep() {
    if (rm || window.innerWidth < 760) return;
    var steps = [{ t: 80, d: 900 }, { t: 35, d: 700 }];
    setTimeout(function () {
      var i = 0;
      function next() {
        if (i >= steps.length) return;
        var st = steps[i++], from = pos, to = st.t, t0 = performance.now();
        (function fr(now) {
          if (window.innerWidth < 760) {
            setPos(50);
            return;
          }
          var p = Math.min((now - t0) / st.d, 1);
          setPos(from + (to - from) * (1 - Math.pow(1 - p, 3)));
          if (p < 1) requestAnimationFrame(fr); else setTimeout(next, 200);
        })(t0);
      }
      next();
    }, 800);
  }

  /* init */
  function init(data) {
    data.forEach(function (s) { scenes[s.id] = s; });
    pills.forEach(function (p) { if (!scenes[p.dataset.feed]) p.style.display = 'none'; });
    var first = data[0];
    if (first) { activeId = first.id; first._pre = true; applyScene(first); }
    introSweep();
  }

  var root = document.body.dataset.root || '';
  if (window.location.protocol === 'file:') {
    init(FALLBACK);
  } else {
    fetch(root + 'assets/data/hero-scenes.json')
      .then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
      .then(init)
      .catch(function () { init(FALLBACK); });
  }
})();
