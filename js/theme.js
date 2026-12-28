(function () {
  const STORAGE_KEY = 'parkgrid_theme';

  function getTheme() {
    return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  }

  function applyTheme(theme, persist = true) {
    const clean = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', clean);

    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', clean === 'dark' ? '#070B12' : '#F3F6FB');

    if (persist) {
      try { localStorage.setItem(STORAGE_KEY, clean); } catch (e) {}
    }

    window.dispatchEvent(new CustomEvent('parkgrid:themechange', { detail: { theme: clean } }));
  }

  function toggleTheme() {
    applyTheme(getTheme() === 'dark' ? 'light' : 'dark', true);
  }

  document.addEventListener('DOMContentLoaded', () => {
    const btn = document.getElementById('theme-toggle');
    if (btn) btn.addEventListener('click', toggleTheme);
  });

  window.ParkGridTheme = { get: getTheme, set: applyTheme, toggle: toggleTheme };
})();