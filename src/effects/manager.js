const EFFECT_LOADERS = {
  particles: () => import('./particles.js'),
};

const FOV = 50;
const NEAR = 0.1;
const FAR = 60;
const FADE_MS = 220;
const delay = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));

export function createEffectManager({ container, onUnavailable } = {}) {
  const abort = new AbortController();
  const pointer = { x: 0, y: 0 };
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  let THREE = null;
  let renderer = null;
  let canvas = null;
  let initPromise = null;
  let resizeObserver = null;
  let intersectionObserver = null;

  let scene = null;
  let camera = null;
  let effect = null;
  let effectAbort = null;
  let effectId = null;
  let requestedId = null;

  let width = 1;
  let height = 1;
  let lowPower = false;
  let paused = true;
  let running = false;
  let rafId = 0;
  let lastTime = 0;
  let generation = 0;
  let disposed = false;
  let visible = true;
  let contextLost = false;

  function detectLowPower() {
    const small = Math.min(window.innerWidth, window.innerHeight) < 700;
    const cores = navigator.hardwareConcurrency || 8;
    const memory = navigator.deviceMemory || 8;
    return small || cores <= 4 || memory <= 4;
  }

  function measure() {
    width = Math.max(1, container.clientWidth || 1);
    height = Math.max(1, container.clientHeight || 1);
  }

  function onPointerMove(event) {
    pointer.x = (event.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
    pointer.y = -((event.clientY / Math.max(1, window.innerHeight)) * 2 - 1);
  }

  function onVisibilityChange() {
    updateLoop();
  }

  function onContextLost(event) {
    event.preventDefault();
    contextLost = true;
    stopLoop();
  }

  function onContextRestored() {
    contextLost = false;
    if (disposed) return;
    const id = requestedId;
    disposeEffect();
    if (id) setEffect(id);
  }

  function initThree() {
    if (initPromise) return initPromise;
    initPromise = (async () => {
      try {
        const mod = await import('three');
        if (disposed) return false;
        THREE = mod;
        lowPower = detectLowPower();

        canvas = document.createElement('canvas');
        canvas.className = 'fx-canvas';
        canvas.setAttribute('aria-hidden', 'true');

        renderer = new THREE.WebGLRenderer({
          canvas,
          alpha: true,
          antialias: !lowPower,
          powerPreference: 'high-performance',
        });
        renderer.setClearColor(0x000000, 0);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lowPower ? 1.5 : 2));

        canvas.addEventListener('webglcontextlost', onContextLost, { signal: abort.signal });
        canvas.addEventListener('webglcontextrestored', onContextRestored, { signal: abort.signal });

        container.replaceChildren(canvas);
        measure();
        renderer.setSize(width, height, false);

        window.addEventListener('pointermove', onPointerMove, { passive: true, signal: abort.signal });
        document.addEventListener('visibilitychange', onVisibilityChange, { signal: abort.signal });

        if ('ResizeObserver' in window) {
          resizeObserver = new ResizeObserver(onResize);
          resizeObserver.observe(container);
        } else {
          window.addEventListener('resize', onResize, { signal: abort.signal });
        }

        if ('IntersectionObserver' in window) {
          intersectionObserver = new IntersectionObserver(
            (entries) => {
              for (const entry of entries) visible = entry.isIntersecting;
              updateLoop();
            },
            { threshold: 0.01 },
          );
          intersectionObserver.observe(container);
        }

        return true;
      } catch (error) {
        console.warn('WebGL renderer unavailable', error);
        renderer = null;
        canvas = null;
        onUnavailable?.();
        return false;
      }
    })();
    return initPromise;
  }

  function onResize() {
    if (disposed || !renderer) return;
    measure();
    renderer.setSize(width, height, false);
    if (camera) {
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    }
    if (effect && typeof effect.resize === 'function') effect.resize(width, height);
    if (paused && effect) renderOnce();
  }

  function canRun() {
    return (
      !disposed &&
      !paused &&
      !contextLost &&
      visible &&
      !document.hidden &&
      Boolean(effect && renderer && scene && camera)
    );
  }

  function updateLoop() {
    if (canRun()) {
      if (!running) startLoop();
    } else {
      stopLoop();
    }
  }

  function startLoop() {
    if (running) return;
    running = true;
    lastTime = performance.now();
    rafId = requestAnimationFrame(frame);
  }

  function stopLoop() {
    running = false;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  function frame(now) {
    if (!running) return;
    if (!canRun()) {
      running = false;
      rafId = 0;
      return;
    }
    rafId = requestAnimationFrame(frame);
    const delta = Math.min(Math.max((now - lastTime) / 1000, 0), 0.05);
    lastTime = now;
    step(delta);
  }

  function step(delta) {
    if (!effect || !renderer || !scene || !camera) return;
    effect.update(delta, pointer);
    renderer.render(scene, camera);
  }

  function renderOnce() {
    if (!effect || !renderer || !scene || !camera || contextLost) return;
    effect.update(0, pointer);
    renderer.render(scene, camera);
  }

  function revealCanvas(token) {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (disposed || token !== generation || !canvas) return;
        canvas.classList.add('is-ready');
      });
    });
  }

  function disposeEffect() {
    stopLoop();
    if (effectAbort) {
      effectAbort.abort();
      effectAbort = null;
    }
    if (effect) {
      try {
        effect.dispose();
      } catch (error) {
        console.warn('Effect dispose failed', error);
      }
      effect = null;
    }
    if (scene) {
      scene.clear();
      scene = null;
    }
    camera = null;
    effectId = null;
  }

  async function setEffect(id) {
    if (disposed || !EFFECT_LOADERS[id]) return false;
    const token = ++generation;
    requestedId = id;
    stopLoop();

    if (effect && canvas && !motionQuery.matches) {
      canvas.classList.remove('is-ready');
      await delay(FADE_MS);
      if (disposed || token !== generation) return false;
    }

    disposeEffect();

    const ready = await initThree();
    if (!ready || disposed || token !== generation) return false;
    if (contextLost) return false;

    let mod;
    try {
      mod = await EFFECT_LOADERS[id]();
    } catch (error) {
      console.warn(`Effect "${id}" failed to load`, error);
      return false;
    }
    if (disposed || token !== generation || contextLost) return false;

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(FOV, width / height, NEAR, FAR);
    camera.position.set(0, 0, 4.4);
    effectAbort = new AbortController();

    const ctx = {
      THREE,
      scene,
      camera,
      renderer,
      pointer,
      lowPower,
      width,
      height,
      signal: effectAbort.signal,
    };

    try {
      effect = mod.create(ctx);
    } catch (error) {
      console.warn(`Effect "${id}" setup failed`, error);
      effect = null;
    }

    if (!effect || typeof effect.update !== 'function' || typeof effect.dispose !== 'function') {
      scene.clear();
      scene = null;
      camera = null;
      effect = null;
      return false;
    }

    effectId = id;
    if (typeof effect.resize === 'function') effect.resize(width, height);
    renderOnce();
    if (!paused) updateLoop();
    revealCanvas(token);
    return true;
  }

  function play() {
    paused = false;
    if (effect) updateLoop();
  }

  function pause() {
    paused = true;
    stopLoop();
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    generation += 1;
    stopLoop();
    abort.abort();
    resizeObserver?.disconnect();
    intersectionObserver?.disconnect();
    disposeEffect();
    if (renderer) {
      renderer.dispose();
      renderer = null;
    }
    if (canvas && canvas.parentNode) canvas.parentNode.removeChild(canvas);
    canvas = null;
    THREE = null;
  }

  return {
    setEffect,
    play,
    pause,
    dispose,
    get effectId() {
      return effectId;
    },
  };
}
