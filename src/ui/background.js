function supportsWebGL() {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return false;
    const lose = gl.getExtension('WEBGL_lose_context');
    if (lose) lose.loseContext();
    return true;
  } catch {
    return false;
  }
}

function scheduleIdle(callback) {
  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(callback, { timeout: 2500 });
  } else {
    window.setTimeout(callback, 700);
  }
}

export function initBackground() {
  const container = document.querySelector('[data-fx-container]');
  if (!container || !supportsWebGL()) return;

  const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  let manager = null;
  let managerPromise = null;
  let failed = false;
  let wanted = false;
  let started = false;

  async function ensureManager() {
    if (manager || failed) return manager;
    if (!managerPromise) {
      managerPromise = import('../effects/manager.js')
        .then(({ createEffectManager }) => {
          manager = createEffectManager({
            container,
            onUnavailable: () => {
              failed = true;
              manager = null;
              started = false;
            },
          });
          return manager;
        })
        .catch((error) => {
          console.warn('Background effect failed to load', error);
          failed = true;
          manager = null;
          return null;
        });
    }
    return managerPromise;
  }

  async function activate() {
    if (failed || !wanted) return;
    const instance = await ensureManager();
    if (!instance || failed || !wanted) return;
    if (instance.effectId !== 'particles') {
      const ready = await instance.setEffect('particles');
      if (!ready || failed || !wanted) return;
    }
    started = true;
    instance.play();
  }

  function applyPreference() {
    if (reduceQuery.matches) {
      wanted = false;
      if (manager) manager.pause();
      return;
    }
    wanted = true;
    if (manager && started) {
      manager.play();
      return;
    }
    scheduleIdle(() => {
      if (wanted) activate();
    });
  }

  reduceQuery.addEventListener('change', applyPreference);
  applyPreference();
}
