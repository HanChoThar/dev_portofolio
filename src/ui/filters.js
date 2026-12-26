import { projects } from '../data/projects.js';

export function initFilters() {
  const bar = document.querySelector('[data-project-filters]');
  const cards = [...document.querySelectorAll('[data-project-card]')];
  if (!bar || !cards.length) return;

  const buttons = [...bar.querySelectorAll('[data-filter]')];
  const status = document.querySelector('[data-project-count]');
  const total = cards.length;

  const tagsFor = (card) => {
    try {
      const parsed = JSON.parse(card.dataset.tags || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  function apply(filter) {
    let shown = 0;
    for (const card of cards) {
      const match = filter === 'all' || tagsFor(card).includes(filter);
      card.hidden = !match;
      if (match) shown += 1;
    }
    for (const btn of buttons) {
      btn.setAttribute('aria-pressed', String(btn.dataset.filter === filter));
    }
    if (status) {
      status.textContent =
        filter === 'all' ? `Showing all ${total} projects` : `Showing ${shown} of ${total} projects`;
    }
  }

  bar.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-filter]');
    if (!btn || !bar.contains(btn)) return;
    apply(btn.dataset.filter);
  });
}
