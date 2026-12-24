(() => {
  let theme = 'dark';
  try {
    const savedTheme = localStorage.getItem('frameiq-theme');
    if (savedTheme === 'light' || savedTheme === 'dark') theme = savedTheme;
  } catch (error) {
    console.warn('Saved theme could not be read.', error);
  }

  const root = document.documentElement;
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
  document.addEventListener('DOMContentLoaded', () => {
    if (document.body) document.body.dataset.theme = root.dataset.theme;
    document.querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', theme === 'light' ? '#FFFFFF' : '#07061A');
  }, { once: true });
})();
