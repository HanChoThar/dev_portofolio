export function initGlow() {
  const glow = document.querySelector('[data-cursor-glow]');
  if (!glow) return;

  const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const fineQuery = window.matchMedia('(pointer: fine)');

  let pendingX = null;
  let pendingY = null;
  let raf = 0;
  let active = false;

  function paint() {
    raf = 0;
    if (pendingX === null || pendingY === null) return;
    glow.style.setProperty('--glow-x', `${pendingX.toFixed(1)}px`);
    glow.style.setProperty('--glow-y', `${pendingY.toFixed(1)}px`);
    pendingX = null;
    pendingY = null;
  }

  function show() {
    if (!active) {
      active = true;
      glow.classList.add('is-active');
    }
  }

  function onPointer(event) {
    if (reduceQuery.matches) return;
    pendingX = event.clientX;
    pendingY = event.clientY;
    show();
    if (!raf) raf = window.requestAnimationFrame(paint);
  }

  function onResize() {
    if (pendingX !== null) pendingX = Math.min(pendingX, window.innerWidth);
    if (pendingY !== null) pendingY = Math.min(pendingY, window.innerHeight);
  }

  window.addEventListener('pointermove', onPointer, { passive: true });
  window.addEventListener('pointerdown', onPointer, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });

  if (fineQuery.matches && !reduceQuery.matches) {
    pendingX = window.innerWidth * 0.72;
    pendingY = window.innerHeight * 0.24;
    show();
    paint();
  }

  reduceQuery.addEventListener('change', () => {
    if (reduceQuery.matches) {
      window.cancelAnimationFrame(raf);
      raf = 0;
      pendingX = null;
      pendingY = null;
      active = false;
      glow.classList.remove('is-active');
    }
  });
}
