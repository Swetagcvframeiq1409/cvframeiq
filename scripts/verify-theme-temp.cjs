const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');

const base = 'http://127.0.0.1:5514';
const shotsDir = path.join(__dirname, '..', 'assets', 'img');
const checks = [];
const screenshots = [];
const errors = [];
const check = (name, pass, details = '') => checks.push({ name, pass: Boolean(pass), details });
const pause = (ms = 120) => new Promise(resolve => setTimeout(resolve, ms));

function rgb(value) {
  const match = value.match(/rgba?\(([^)]+)\)/);
  if (!match) return [0, 0, 0, 1];
  const values = match[1].split(',').map(Number);
  return [values[0], values[1], values[2], values[3] ?? 1];
}

function luminance([r, g, b]) {
  const linear = [r, g, b].map(value => {
    value /= 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
}

function composite(foreground, background) {
  return [0, 1, 2].map(i => foreground[i] * foreground[3] + background[i] * (1 - foreground[3]));
}

function contrast(foreground, background) {
  const a = luminance(foreground);
  const b = luminance(background);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('pageerror', error => errors.push(error.message));
  await page.emulateMedia({ colorScheme: 'light' });

  const response = await page.goto(`${base}/`, { waitUntil: 'networkidle' });
  check('Homepage responds 200', response.status() === 200, String(response.status()));
  check('Initial theme is dark with no saved value, despite light OS', await page.evaluate(
    () => document.documentElement.dataset.theme === 'dark' && localStorage.getItem('frameiq-theme') === null
  ));
  check('Theme initializer is the first script before stylesheets', await page.evaluate(() => {
    const script = document.head.querySelector('script[src]');
    const stylesheet = document.head.querySelector('link[rel="stylesheet"]');
    return script?.getAttribute('src') === 'assets/js/theme-init.js'
      && (!stylesheet || Boolean(script.compareDocumentPosition(stylesheet) & Node.DOCUMENT_POSITION_FOLLOWING));
  }));

  const setTheme = async (theme, selector = '.site-header [data-theme-toggle]') => {
    if (await page.evaluate(() => document.documentElement.dataset.theme) === theme) return;
    await page.locator(selector).click();
    check(`${theme} toggle starts theme-transition`, await page.evaluate(
      () => document.documentElement.classList.contains('theme-transition')
    ));
    await pause(400);
  };
  await setTheme('light');
  check('Theme toggle persists after reload', await page.evaluate(
    () => document.documentElement.dataset.theme === 'light' && localStorage.getItem('frameiq-theme') === 'light'
  ));
  check('Theme transition class clears after toggle', !(await page.evaluate(
    () => document.documentElement.classList.contains('theme-transition')
  )));
  await page.reload({ waitUntil: 'networkidle' });
  check('Saved light theme restores without a transition flash', await page.evaluate(
    () => document.documentElement.dataset.theme === 'light' && !document.documentElement.classList.contains('theme-transition')
  ));

  const secondTab = await context.newPage();
  await secondTab.goto(`${base}/`, { waitUntil: 'networkidle' });
  check('Saved theme applies on another page', await secondTab.evaluate(
    () => document.documentElement.dataset.theme === 'light'
  ));
  await secondTab.locator('.site-header [data-theme-toggle]').click();
  await page.waitForFunction(() => document.documentElement.dataset.theme === 'dark');
  check('Storage event synchronizes theme across tabs', await page.evaluate(
    () => document.documentElement.dataset.theme === 'dark'
  ));
  await secondTab.close();
  await setTheme('light');

  const pageSanity = {};
  for (const route of ['/pages/sectors/healthcare.html', '/pages/blog.html', '/pages/contact.html']) {
    const result = await page.goto(`${base}${route}`, { waitUntil: 'networkidle' });
    const state = await page.evaluate(() => ({
      theme: document.documentElement.dataset.theme,
      header: getComputedStyle(document.querySelector('.site-header')).backgroundColor,
      cta: Boolean(document.querySelector('.footer-cta')),
      footer: getComputedStyle(document.querySelector('.site-footer')).backgroundColor,
      sections: Array.from(document.querySelectorAll('main > section')).slice(0, 8).map(section => {
        const heading = section.querySelector('h1,h2,h3');
        const paragraph = section.querySelector('p');
        return {
          name: section.id || section.className || heading?.textContent.trim().slice(0, 32),
          background: getComputedStyle(section).backgroundColor,
          image: getComputedStyle(section).backgroundImage,
          heading: heading ? { text: heading.textContent.trim().slice(0, 42), color: getComputedStyle(heading).color } : null,
          body: paragraph ? getComputedStyle(paragraph).color : null
        };
      })
    }));
    pageSanity[route] = state;
    check(`${route} remains light-theme readable`, result.status() === 200 && state.theme === 'light' && state.cta);
  }
  await page.goto(`${base}/`, { waitUntil: 'networkidle' });

  const breakpoints = [];
  for (const width of [1920, 1440, 1280, 1080, 1079, 1024, 768, 390, 360, 900, 899]) {
    await page.setViewportSize({ width, height: 900 });
    breakpoints.push({
      target: width,
      ...(await page.evaluate(() => ({
        actual: innerWidth,
        desktop: matchMedia('(min-width: 1080px)').matches,
        nav: getComputedStyle(document.querySelector('.site-header .nav')).display,
        login: getComputedStyle(document.querySelector('.header-login')).display,
        burger: getComputedStyle(document.querySelector('.mobile-menu__toggle')).display,
        ctaActions: getComputedStyle(document.querySelector('.footer-cta__actions')).flexDirection,
        overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth
      })))
    });
  }
  check('Desktop nav visible at 1080, hidden at 1079', breakpoints.find(x => x.target === 1080).desktop
    && breakpoints.find(x => x.target === 1080).nav === 'flex'
    && breakpoints.find(x => x.target === 1080).login !== 'none'
    && !breakpoints.find(x => x.target === 1079).desktop
    && breakpoints.find(x => x.target === 1079).nav === 'none'
    && breakpoints.find(x => x.target === 1079).burger === 'flex', JSON.stringify(breakpoints.filter(x => [1080, 1079].includes(x.target))));
  check('CTA buttons stack only below 900px', breakpoints.find(x => x.target === 900).ctaActions === 'row' && breakpoints.find(x => x.target === 899).ctaActions === 'column', JSON.stringify(breakpoints.filter(x => [900, 899].includes(x.target))));
  check('No horizontal overflow at tested widths', breakpoints.every(x => !x.overflow));

  const themes = {};
  const contrastRows = {};
  const menuChecks = {};
  const save = async name => {
    const file = path.join(shotsDir, name);
    await page.screenshot({ path: file, animations: 'disabled' });
    screenshots.push(file);
  };

  for (const theme of ['light', 'dark']) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await setTheme(theme);
    await page.evaluate(() => window.scrollTo(0, 0));
    await pause(100);
    const style = await page.evaluate(() => {
      const get = selector => {
        const element = document.querySelector(selector);
        const computed = getComputedStyle(element);
        return {
          bg: computed.backgroundColor,
          image: computed.backgroundImage,
          color: computed.color,
          border: computed.borderBottomColor,
          shadow: computed.boxShadow,
          height: computed.height,
          radius: computed.borderRadius,
          padding: computed.padding,
          backdrop: computed.backdropFilter,
          weight: computed.fontWeight,
          size: computed.fontSize
        };
      };
      return {
        theme: document.documentElement.dataset.theme,
        header: get('.site-header'),
        logo: get('.site-header .brand'),
        iq: get('.site-header .brand__iq'),
        nav: get('.site-header .nav__button'),
        active: get('.site-header .nav__link'),
        login: get('.site-header .header-login'),
        start: get('.site-header .header-start'),
        panel: get('.mega'),
        title: get('.mega__title'),
        description: get('.mega__desc'),
        icon: get('.mega__icon'),
        cta: get('.footer-cta__inner'),
        heading: get('.footer-cta h2'),
        headingText: document.querySelector('.footer-cta h2').innerText,
        paragraphColor: getComputedStyle(document.querySelector('.footer-cta__sub')).color,
        ctaText: document.querySelector('.footer-cta__sub').innerText,
        contactText: document.querySelector('.footer-cta__contact').innerText,
        contactSize: getComputedStyle(document.querySelector('.footer-cta__contact')).fontSize,
        contactColor: getComputedStyle(document.querySelector('.footer-cta__contact')).color,
        contactLinks: Array.from(document.querySelectorAll('.footer-cta__contact a')).map(a => a.getAttribute('href')),
        actions: Array.from(document.querySelectorAll('.footer-cta__actions a')).map(a => ({
          text: a.innerText.trim(),
          href: a.getAttribute('href'),
          color: getComputedStyle(a).color,
          bg: getComputedStyle(a).backgroundColor,
          image: getComputedStyle(a).backgroundImage
        })),
        surround: getComputedStyle(document.querySelector('.footer-cta')).backgroundColor,
        footer: getComputedStyle(document.querySelector('.site-footer')).backgroundColor
      };
    });
    themes[theme] = style;
    check(`${theme} CTA text, dimensions, contact and actions`, style.heading.weight === '800'
      && parseFloat(style.heading.size) >= 80
      && style.headingText.startsWith('Ready to Deploy\nAI That Actually Works?')
      && style.cta.radius === '48px'
      && style.contactSize === '17px'
      && style.actions.length === 2
      && style.contactLinks[0].startsWith('tel:')
      && style.contactLinks[1].startsWith('mailto:')
      && style.ctaText === 'Book a free 30-min strategy call. We’ll review your use case, show you a live demo, and give you an honest timeline + cost estimate, no fluff.');
    check(`${theme} CTA link destinations`, style.actions[0].href.endsWith('/pages/contact.html') && style.actions[1].href.endsWith('/pages/sectors.html'));
    check(`${theme} footer stays dark`, style.footer === 'rgb(18, 18, 18)');
    if (theme === 'light') {
      check('Light header surface, Login and logo', style.header.bg === 'rgba(255, 255, 255, 0.92)' && style.login.color === 'rgb(20, 18, 43)' && style.iq.color === 'rgb(124, 92, 240)');
      check('Light CTA surround', style.surround === 'rgb(247, 247, 251)');
    } else {
      check('Dark header surface and nav text', style.header.bg === 'rgba(8, 9, 13, 0.88)' && style.nav.color === 'rgb(216, 212, 240)' && style.login.color === 'rgb(255, 255, 255)');
      check('Dark CTA gradient', style.cta.image.includes('rgb(15, 19, 48)') && style.cta.image.includes('rgb(42, 18, 99)') && style.cta.image.includes('rgb(26, 14, 69)'));
    }
    await save(`frameiq-header-closed-${theme}.png`);
    await page.evaluate(() => window.scrollTo(0, 600));
    await pause(200);
    const scrolled = await page.evaluate(() => ({
      height: getComputedStyle(document.querySelector('.site-header')).height,
      isScrolled: document.querySelector('.site-header').classList.contains('is-scrolled')
    }));
    check(`${theme} scrolled header is 68px`, scrolled.height === '68px' && scrolled.isScrolled, JSON.stringify(scrolled));
    await save(`frameiq-header-scrolled-${theme}.png`);
    await page.evaluate(() => window.scrollTo(0, 0));

    const labels = ['Solutions', 'Products', 'Hardware', 'Demos', 'Resources', 'About'];
    const menuState = [];
    for (let index = 0; index < labels.length; index++) {
      const label = labels[index];
      await page.locator('.site-header .nav__button').nth(index).hover();
      await pause(160);
      const current = await page.evaluate(label => {
        const button = Array.from(document.querySelectorAll('.site-header .nav__button')).find(el => el.textContent.trim().startsWith(label));
        const item = button.closest('.nav__item');
        const panel = item.querySelector('.mega');
        const child = selector => {
          const el = panel.querySelector(selector);
          return el && { bg: getComputedStyle(el).backgroundColor, color: getComputedStyle(el).color };
        };
        return {
          open: item.classList.contains('is-open'),
          expanded: button.getAttribute('aria-expanded'),
          openCount: document.querySelectorAll('.site-header .nav__item.is-open').length,
          panel: getComputedStyle(panel).backgroundColor,
          title: child('.mega__title'),
          desc: child('.mega__desc'),
          icon: child('.mega__icon'),
          bookDemo: panel.querySelector('.mega__strip-demo')?.innerText.trim(),
          overlayBlur: getComputedStyle(document.querySelector('.mega-overlay')).backdropFilter,
          promo: panel.querySelector('.mega__demos-card')?.innerText.trim().replace(/\\s+/g, ' '),
          draft: panel.innerText.includes('Draft - pending content')
        };
      }, label);
      menuState.push({ label, ...current });
      check(`${theme} ${label} hover opens one dropdown`, current.open && current.expanded === 'true' && current.openCount === 1, JSON.stringify(current));
      if (label === 'Demos') check(`${theme} Demos promo has no draft placeholder`, Boolean(current.promo) && !current.draft, current.promo || 'missing');
      await save(`frameiq-dropdown-${label.toLowerCase()}-${theme}.png`);
      await page.keyboard.press('Escape');
      await pause(80);
    }
    menuChecks[theme] = menuState;

    const trigger = page.locator('.site-header .nav__button').first();
    await trigger.focus();
    await page.keyboard.press('ArrowDown');
    await pause(100);
    const keyOpen = await page.evaluate(() => ({
      expanded: document.querySelector('.site-header .nav__button').getAttribute('aria-expanded'),
      focused: document.activeElement.className,
      count: document.querySelectorAll('.site-header .nav__item.is-open').length
    }));
    await page.keyboard.press('Escape');
    await pause(80);
    const keyClose = await page.evaluate(() => ({
      expanded: document.querySelector('.site-header .nav__button').getAttribute('aria-expanded'),
      focused: document.activeElement.className
    }));
    check(`${theme} keyboard arrow and Escape behavior`, keyOpen.expanded === 'true' && keyOpen.focused === 'mega__item' && keyOpen.count === 1 && keyClose.expanded === 'false' && keyClose.focused === 'nav__button', JSON.stringify({ keyOpen, keyClose }));

    await page.locator('.site-header .nav__button').nth(0).hover();
    await pause(140);
    await page.locator('.site-header .nav__button').nth(1).hover();
    await pause(140);
    check(`${theme} one menu at a time`, await page.evaluate(() => document.querySelectorAll('.site-header .nav__item.is-open').length === 1));
    await page.keyboard.press('Escape');
    await page.locator('.footer-cta').scrollIntoViewIfNeeded();
    await pause(180);
    await save(`frameiq-cta-${theme}.png`);

    const stops = theme === 'light'
      ? [[28, 27, 61, 1], [75, 53, 144, 1], [107, 70, 184, 1], [58, 42, 124, 1]]
      : [[15, 19, 48, 1], [42, 18, 99, 1], [26, 14, 69, 1]];
    const contrastValues = {
      nav: contrast(rgb(style.nav.color), theme === 'light' ? [255, 255, 255] : [8, 9, 13, 1]),
      active: contrast(rgb(style.active.color), composite(rgb(style.active.bg), theme === 'light' ? [255, 255, 255] : [8, 9, 13, 1])),
      login: contrast(rgb(style.login.color), theme === 'light' ? [255, 255, 255] : [8, 9, 13, 1]),
      getStarted: Math.min(contrast([255,255,255,1], [124,92,240,1]), contrast([255,255,255,1], [109,63,224,1])),
      dropdownTitle: contrast(rgb(style.title.color), theme === 'light' ? [255,255,255,1] : [16,14,34,1]),
      dropdownDescription: contrast(rgb(style.description.color), theme === 'light' ? [255,255,255,1] : [16,14,34,1]),
      ctaParagraph: Math.min(...stops.map(bg => contrast(composite([255, 255, 255, 0.78], bg), bg))),
      ctaContact: Math.min(...stops.map(bg => contrast(composite(rgb(style.contactColor), bg), bg))),
      ctaPrimary: contrast(rgb(style.actions[0].color), rgb(style.actions[0].bg)),
      ctaSecondary: Math.min(...stops.map(bg => contrast(rgb(style.actions[1].color), composite(rgb(style.actions[1].bg), bg))))
    };
    contrastRows[theme] = contrastValues;
    check(`${theme} rendered text contrast minimum >=4.5:1`, Object.values(contrastValues).every(value => value >= 4.5), JSON.stringify(contrastValues));
  }

  for (const theme of ['light', 'dark']) {
    await page.setViewportSize({ width: 390, height: 900 });
    await setTheme(theme);
    await page.evaluate(() => window.scrollTo(0, 420));
    await pause(80);
    const startingScroll = await page.evaluate(() => scrollY);
    await page.locator('.mobile-menu__toggle').focus();
    await page.keyboard.press('Enter');
    await pause(400);
    const drawer = await page.evaluate(() => {
      const menu = document.querySelector('.mobile-menu');
      const first = menu.querySelector('.mobile-menu__header [data-theme-toggle]');
      return {
        open: menu.classList.contains('is-open'),
        theme: document.documentElement.dataset.theme,
        toggleAtTop: Boolean(first),
        focusInside: menu.contains(document.activeElement),
        focusClass: document.activeElement.className,
        locked: getComputedStyle(document.body).position === 'fixed',
        targetHeights: Array.from(menu.querySelectorAll('.mobile-menu__group,.mobile-menu__header [data-theme-toggle],.mobile-menu__login,.mobile-menu__contact')).map(el => el.getBoundingClientRect().height)
      };
    });
    check(`${theme} mobile drawer, theme control and scroll lock`, drawer.open && drawer.theme === theme && drawer.toggleAtTop && drawer.focusInside && drawer.locked, JSON.stringify(drawer));
    check(`${theme} mobile tap targets >=44px`, drawer.targetHeights.every(height => height >= 44), JSON.stringify(drawer.targetHeights));
    await save(`frameiq-mobile-drawer-${theme}.png`);

    await page.locator('.mobile-menu .mobile-menu__header [data-theme-toggle]').click();
    await pause(400);
    const afterDrawerToggle = await page.evaluate(() => ({
      theme: document.documentElement.dataset.theme,
      labels: Array.from(document.querySelectorAll('[data-theme-toggle]')).map(button => button.getAttribute('aria-label'))
    }));
    check(`${theme} drawer toggle syncs all toggles`, afterDrawerToggle.theme !== theme && afterDrawerToggle.labels.length === 2 && afterDrawerToggle.labels.every(label => label === `Switch to ${afterDrawerToggle.theme === 'light' ? 'dark' : 'light'} theme`), JSON.stringify(afterDrawerToggle));
    const groups = page.locator('.mobile-menu__group');
    await groups.nth(0).click();
    await groups.nth(1).click();
    const accordion = await page.evaluate(() => Array.from(document.querySelectorAll('.mobile-menu__group')).slice(0, 2).map(button => button.getAttribute('aria-expanded')));
    check(`${theme} mobile accordion opens one group at a time`, accordion[0] === 'false' && accordion[1] === 'true', JSON.stringify(accordion));
    const menu = page.locator('.mobile-menu');
    await menu.locator('.mobile-menu__header [data-theme-toggle]').focus();
    await page.keyboard.press('Shift+Tab');
    const lastFocus = await page.evaluate(() => document.activeElement.className);
    await page.keyboard.press('Tab');
    const firstFocus = await page.evaluate(() => document.activeElement.className);
    check(`${theme} mobile focus trap wraps`, lastFocus === 'mobile-menu__contact' && firstFocus === 'theme-toggle', JSON.stringify({ lastFocus, firstFocus }));
    await page.keyboard.press('Escape');
    await pause(100);
    const closed = await page.evaluate(() => ({
      open: document.querySelector('.mobile-menu').classList.contains('is-open'),
      locked: getComputedStyle(document.body).position === 'fixed',
      scroll: scrollY
    }));
    check(`${theme} Escape restores scroll position`, !closed.open && !closed.locked && Math.abs(closed.scroll - startingScroll) < 3, JSON.stringify({ startingScroll, ...closed }));
  }

  await page.setViewportSize({ width: 360, height: 900 });
  await page.evaluate(() => window.scrollTo(0, 0));
  const narrow = await page.evaluate(() => {
    const card = document.querySelector('.footer-cta__inner');
    const rect = card.getBoundingClientRect();
    const styles = getComputedStyle(card);
    return {
      viewport: innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      cardWidth: rect.width,
      radius: styles.borderRadius,
      padding: styles.padding,
      actions: getComputedStyle(document.querySelector('.footer-cta__actions')).flexDirection
    };
  });
  check('360px CTA fits with mobile radius and stacked buttons', narrow.scrollWidth <= narrow.clientWidth && narrow.radius === '32px' && narrow.actions === 'column', JSON.stringify(narrow));

  await page.setViewportSize({ width: 1440, height: 900 });
  const hrefs = await page.evaluate(() => Array.from(document.querySelectorAll('.site-header a[href],.site-footer a[href],.footer-cta a[href]')).map(anchor => anchor.href).filter(href => href.startsWith(location.origin) && !href.includes('#')));
  const uniqueHrefs = [...new Set(hrefs)];
  const linkResults = await Promise.all(uniqueHrefs.map(async href => {
    try {
      const result = await fetch(href, { method: 'HEAD', cache: 'no-store' });
      return { href, status: result.status };
    } catch (error) {
      return { href, error: error.message };
    }
  }));
  check('All internal header/footer/CTA links return 200', linkResults.every(link => link.status === 200), JSON.stringify(linkResults.filter(link => link.status !== 200)));

  await page.route('**/index.html?synthetic-cta-optout', async route => {
    const response = await route.fetch();
    const html = await response.text();
    await route.fulfill({ response, body: html.replace(/<main(?=[\s>])/, '<main data-no-footer-cta') });
  });
  const optoutResponse = await page.goto(`${base}/index.html?synthetic-cta-optout`, { waitUntil: 'networkidle' });
  check('data-no-footer-cta opt-out suppresses the generated CTA', optoutResponse.status() === 200 && await page.evaluate(
    () => Boolean(document.querySelector('main[data-no-footer-cta]')) && !document.querySelector('.footer-cta')
  ));
  await page.unroute('**/index.html?synthetic-cta-optout');
  const notFound = await page.goto(`${base}/404.html`, { waitUntil: 'networkidle' });
  check('404 page omits deployment CTA', notFound.status() === 200 && await page.evaluate(
    () => Boolean(document.querySelector('main.not-found')) && !document.querySelector('.footer-cta')
  ));

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`${base}/`, { waitUntil: 'networkidle' });
  const reduced = await page.evaluate(() => ({
    reduce: matchMedia('(prefers-reduced-motion: reduce)').matches,
    ready: document.querySelector('.footer-cta').classList.contains('js-ready'),
    visible: document.querySelector('.footer-cta').classList.contains('is-visible')
  }));
  check('Reduced motion skips CTA reveal animation', reduced.reduce && !reduced.ready && reduced.visible, JSON.stringify(reduced));

  await page.evaluate(() => localStorage.setItem('frameiq-theme', 'light'));
  await page.route('**/assets/js/theme-init.js', async route => {
    await new Promise(resolve => setTimeout(resolve, 300));
    await route.continue();
  });
  await page.goto(`${base}/`, { waitUntil: 'domcontentloaded' });
  const throttled = await page.evaluate(() => ({
    theme: document.documentElement.dataset.theme,
    scheme: document.documentElement.style.colorScheme,
    firstScript: document.head.querySelector('script[src]')?.getAttribute('src')
  }));
  await page.unroute('**/assets/js/theme-init.js');
  check('Throttled load starts with saved theme before render', throttled.theme === 'light' && throttled.scheme === 'light' && throttled.firstScript === 'assets/js/theme-init.js', JSON.stringify(throttled));
  check('Zero browser console/page errors', errors.length === 0, JSON.stringify(errors));

  const screenshotInfo = screenshots.map(file => ({ path: file, bytes: fs.statSync(file).size }));
  await browser.close();
  console.log(JSON.stringify({
    checks,
    passCount: checks.filter(item => item.pass).length,
    failCount: checks.filter(item => !item.pass).length,
    breakpoints,
    themes,
    contrastRows,
    menuChecks,
    pageSanity,
    checkedLinkCount: uniqueHrefs.length,
    screenshotInfo,
    errors
  }, null, 2));
  if (checks.some(item => !item.pass)) process.exitCode = 1;
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
