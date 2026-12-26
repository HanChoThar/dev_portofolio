const STORAGE_KEY = 'portfolio:theme';

function loadSaved() {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null;
  }
}

function save(value) {
  try {
    window.localStorage.setItem(STORAGE_KEY, value);
  } catch {
    /* storage unavailable: choice lasts for this visit only */
  }
}

export function initTheme() {
  const root = document.documentElement;
  const button = document.querySelector('[data-theme-toggle]');
  const media = window.matchMedia('(prefers-color-scheme: light)');

  const saved = loadSaved();
  if (saved) root.dataset.theme = saved;

  let squishTimer = 0;

  const effective = () => {
    const attr = root.dataset.theme;
    if (attr === 'light' || attr === 'dark') return attr;
    return media.matches ? 'light' : 'dark';
  };

  const sync = () => {
    const current = effective();
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', current === 'light' ? '#f4f6fb' : '#070a12');
    if (!button) return;
    const next = current === 'light' ? 'dark' : 'light';
    const label = `Switch to ${next} theme`;
    button.setAttribute('aria-label', label);
    button.setAttribute('title', label);
    button.setAttribute('aria-checked', String(current === 'light'));
  };

  if (button) {
    button.hidden = false;
    sync();
    button.addEventListener('click', () => {
      const next = effective() === 'light' ? 'dark' : 'light';
      root.dataset.theme = next;
      save(next);
      sync();
      button.classList.remove('is-squish');
      void button.offsetWidth;
      button.classList.add('is-squish');
      window.clearTimeout(squishTimer);
      squishTimer = window.setTimeout(() => button.classList.remove('is-squish'), 700);
    });
  }

  media.addEventListener('change', () => {
    if (!loadSaved()) sync();
  });
}
