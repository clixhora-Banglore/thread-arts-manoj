export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * True only on non-touch desktop/laptop screens (>= 1024px with fine hover pointer).
 * Guarantees Lenis and its loop never load on phones, tablets, or mobile Lighthouse.
 */
export function isDesktopPointer(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const isTouchDevice =
    'ontouchstart' in window || (navigator.maxTouchPoints ?? 0) > 0;
  return hasFinePointer && !isTouchDevice && window.innerWidth >= 1024;
}

/** Runs a callback after page load and browser idle so startup never blocks first paint. */
export function runWhenIdle(callback: () => void, fallbackDelayMs = 200): () => void {
  let cancelled = false;
  let idleHandle: number | null = null;
  let timerHandle: number | null = null;

  const scheduleIdle = () => {
    if (cancelled) return;
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof win.requestIdleCallback === 'function') {
      idleHandle = win.requestIdleCallback(() => {
        if (!cancelled) callback();
      }, { timeout: 1200 });
    } else {
      timerHandle = window.setTimeout(() => {
        if (!cancelled) callback();
      }, fallbackDelayMs);
    }
  };

  const onLoad = () => scheduleIdle();
  if (document.readyState === 'complete') {
    scheduleIdle();
  } else {
    window.addEventListener('load', onLoad, { once: true });
  }

  return () => {
    cancelled = true;
    window.removeEventListener('load', onLoad);
    const win = window as Window & { cancelIdleCallback?: (id: number) => void };
    if (idleHandle !== null && typeof win.cancelIdleCallback === 'function') {
      win.cancelIdleCallback(idleHandle);
    }
    if (timerHandle !== null) {
      window.clearTimeout(timerHandle);
    }
  };
}
