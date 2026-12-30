import { useEffect, useRef, useState } from 'react';
import { HERO_THREAD_PINS, HERO_THREAD_SEQUENCE } from '../data/heroThreadPattern';
import { prefersReducedMotion, runWhenIdle } from '../utils/motion';

interface HeroThreadCanvasProps {
  /** When true, fades canvas out after threads finish to reveal public/images/hero-portrait.jpg. */
  hasRealPortrait: boolean;
}

const DRAW_DURATION_MS = 3000;
const TOTAL_SEGMENTS = HERO_THREAD_SEQUENCE.length - 1;

export function HeroThreadCanvas({ hasRealPortrait }: HeroThreadCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [fadedOut, setFadedOut] = useState(
    () => hasRealPortrait && prefersReducedMotion(),
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = prefersReducedMotion();
    if (reduced && hasRealPortrait) {
      setFadedOut(true);
      return;
    }

    let width = 0;
    let height = 0;
    let radius = 0;
    let cx = 0;
    let cy = 0;
    let pins: Array<{ x: number; y: number }> = [];
    let drawn = 0;
    let rafId = 0;
    let isVisible = true;
    let lastTimestamp = 0;
    let elapsed = 0;
    let fadeTimeout = 0;
    let disposed = false;

    const setupSize = () => {
      const rect = container.getBoundingClientRect();
      const size = Math.max(1, Math.round(rect.width));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = size * dpr;
      canvas.height = size * dpr;
      width = size;
      height = size;
      radius = size * 0.46;
      cx = size / 2;
      cy = size / 2;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      pins = Array.from({ length: HERO_THREAD_PINS }, (_, i) => {
        const angle = (i / HERO_THREAD_PINS) * Math.PI * 2 - Math.PI / 2;
        return {
          x: cx + Math.cos(angle) * radius,
          y: cy + Math.sin(angle) * radius,
        };
      });
    };

    const drawBase = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(cx, cy, width / 2, 0, Math.PI * 2);
      ctx.fill();

      // Subtle rim pins around the circle
      ctx.fillStyle = 'rgba(17, 17, 17, 0.35)';
      for (let i = 0; i < pins.length; i++) {
        ctx.beginPath();
        ctx.arc(pins[i].x, pins[i].y, 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    // Draws ONLY the new segments [from, to) — never re-draws previous threads
    const drawSegmentRange = (from: number, to: number) => {
      if (to <= from) return;
      ctx.strokeStyle = 'rgba(17, 17, 17, 0.22)';
      ctx.lineWidth = Math.max(0.45, width * 0.0017);
      ctx.beginPath();
      for (let s = from; s < to; s++) {
        const a = pins[HERO_THREAD_SEQUENCE[s]];
        const b = pins[HERO_THREAD_SEQUENCE[s + 1]];
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
      }
      ctx.stroke();
    };

    const tick = (timestamp: number) => {
      if (disposed || !isVisible) {
        lastTimestamp = 0;
        rafId = 0;
        return;
      }

      if (lastTimestamp === 0) {
        lastTimestamp = timestamp;
      }
      const delta = Math.min(timestamp - lastTimestamp, 64);
      lastTimestamp = timestamp;
      elapsed += delta;

      const progress = Math.min(elapsed / DRAW_DURATION_MS, 1);
      const eased = 1 - Math.pow(1 - progress, 2.2);
      const targetDrawn = Math.round(eased * TOTAL_SEGMENTS);

      if (targetDrawn > drawn) {
        drawSegmentRange(drawn, targetDrawn);
        drawn = targetDrawn;
      }

      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
        if (hasRealPortrait) {
          fadeTimeout = window.setTimeout(() => {
            if (!disposed) setFadedOut(true);
          }, 250);
        }
      }
    };

    const startLoop = () => {
      if (!disposed && !rafId && drawn < TOTAL_SEGMENTS && isVisible) {
        lastTimestamp = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    let observer: IntersectionObserver | null = null;
    let resizeAttached = false;

    const onResize = () => {
      const currentDrawn = drawn;
      setupSize();
      drawBase();
      drawSegmentRange(0, currentDrawn);
    };

    // Start drawing only after page load and browser idle so startup never blocks paint
    const cancelIdle = runWhenIdle(() => {
      if (disposed) return;
      setupSize();
      drawBase();

      if (reduced) {
        drawSegmentRange(0, TOTAL_SEGMENTS);
        drawn = TOTAL_SEGMENTS;
        return;
      }

      observer =
        typeof IntersectionObserver !== 'undefined'
          ? new IntersectionObserver(
              ([entry]) => {
                isVisible = entry.isIntersecting;
                if (isVisible) {
                  startLoop();
                } else if (rafId) {
                  window.cancelAnimationFrame(rafId);
                  rafId = 0;
                }
              },
              { threshold: 0.05 },
            )
          : null;

      observer?.observe(container);
      startLoop();
      window.addEventListener('resize', onResize, { passive: true });
      resizeAttached = true;
    }, 250);

    return () => {
      disposed = true;
      cancelIdle();
      observer?.disconnect();
      if (resizeAttached) window.removeEventListener('resize', onResize);
      if (rafId) window.cancelAnimationFrame(rafId);
      if (fadeTimeout) window.clearTimeout(fadeTimeout);
    };
  }, [hasRealPortrait]);

  return (
    <div
      ref={containerRef}
      className={`absolute inset-0 w-full h-full rounded-full overflow-hidden transition-opacity duration-700 ease-out pointer-events-none ${
        fadedOut ? 'opacity-0' : 'opacity-100'
      }`}
      aria-hidden={fadedOut}
    >
      <canvas
        ref={canvasRef}
        className="w-full h-full block rounded-full"
        aria-label="Circular black thread art heart weaving between pins"
        role="img"
      />
    </div>
  );
}
