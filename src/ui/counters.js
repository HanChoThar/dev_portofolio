export function initCounters() {
  const counters = [...document.querySelectorAll('[data-count]')];
  if (!counters.length) return;

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finalText = new Map(counters.map((el) => [el, el.textContent]));

  if (reduce.matches || !('IntersectionObserver' in window)) return;

  const format = (el, value) => {
    const suffix = el.dataset.suffix || '';
    return `${Math.round(value).toLocaleString('en-US')}${suffix}`;
  };

  const animate = (el) => {
    const target = Number(el.dataset.count);
    if (!Number.isFinite(target)) return;
    const duration = 900;
    const start = performance.now();
    const tick = (now) => {
      if (reduce.matches) {
        el.textContent = finalText.get(el);
        return;
      }
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = format(el, target * eased);
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        animate(entry.target);
      }
    },
    { threshold: 0.4 },
  );

  for (const el of counters) observer.observe(el);
}
