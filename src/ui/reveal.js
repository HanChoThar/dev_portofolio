export function initReveal() {
  const items = [...document.querySelectorAll('[data-reveal]')];
  if (!items.length || !('IntersectionObserver' in window)) return;

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduce.matches) return;

  const root = document.documentElement;
  root.classList.add('reveal-ready');

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    },
    { threshold: 0.1, rootMargin: '0px 0px -8% 0px' },
  );

  for (const item of items) observer.observe(item);

  reduce.addEventListener('change', (event) => {
    if (!event.matches) return;
    for (const item of items) item.classList.add('is-visible');
    root.classList.remove('reveal-ready');
    observer.disconnect();
  });
}
