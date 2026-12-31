import { useEffect, useRef, useState } from 'react';
import { HERO_PIN_COUNT, HERO_THREAD_ORDER } from '../data/heroPortraitThreads';
import { prefersReducedMotion } from '../utils/motion';

interface HeroThreadCanvasProps {
  /** When true, holds finished drawing for 1.5s then fades out slowly to reveal hero-portrait-fit.jpg. */
  hasRealPortrait: boolean;
  /** Increment to replay the drawing from thread 150. */
  replayKey: number;
  /** Fires once the fade into the final photo has finished (enables "Watch again" and gentle float). */
  onPhaseChange?: (phase: 'drawing' | 'holding' | 'fading' | 'done') => void;
}

const TOTAL_SEGMENTS = HERO_THREAD_ORDER.length - 1;
const INITIAL_THREADS = Math.min(150, TOTAL_SEGMENTS); // Circle is never empty on frame 0
const DRAW_DURATION_MS = 4000; // Finish all 3000 threads in ~4 seconds
const HOLD_BEFORE_FADE_MS = 1500;
const FADE_DURATION_MS = 1200;
const REFERENCE_SIZE = 830;

function targetSegmentsForElapsed(elapsedMs: number): number {
  if (elapsedMs <= 0) return INITIAL_THREADS;
  if (elapsedMs >= DRAW_DURATION_MS) return TOTAL_SEGMENTS;
  const t = elapsedMs / DRAW_DURATION_MS;
  const eased = Math.pow(t, 1.15);
  return Math.round(INITIAL_THREADS + (TOTAL_SEGMENTS - INITIAL_THREADS) * eased);
}

export function HeroThreadCanvas({
  hasRealPortrait,
  replayKey,
  onPhaseChange,
}: HeroThreadCanvasProps) {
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
      onPhaseChange?.('done');
      return;
    }

    setFadedOut(false);
    onPhaseChange?.('drawing');

    let width = 0;
    let radius = 0;
    let cx = 0;
    let cy = 0;
    let pins: Array<{ x: number; y: number }> = [];
    let drawn = 0;
    let rafId = 0;
    let isVisible = true;
    let lastTimestamp = 0;
    let elapsed = 0;
    let holdTimeout = 0;
    let doneTimeout = 0;
    let disposed = false;

    const setupSize = () => {
      const rect = container.getBoundingClientRect();
      const size = Math.max(1, Math.round(rect.width));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = size * dpr;
      canvas.height = size * dpr;
      width = size;
      cx = size / 2;
      cy = size / 2;
      radius = size / 2 - Math.max(0.5, size / REFERENCE_SIZE);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Pin 0 is at the top and pins go clockwise (matches scripts/generate-hero-portrait-threads.mjs).
      pins = Array.from({ length: HERO_PIN_COUNT }, (_, i) => {
        const angle = (2 * Math.PI * i) / HERO_PIN_COUNT;
        return {
          x: cx + Math.sin(angle) * radius,
          y: cy - Math.cos(angle) * radius,
        };
      });
    };

    const drawBase = () => {
      ctx.clearRect(0, 0, width, heightOrWidth(width));
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(cx, cy, width / 2, 0, Math.PI * 2);
      ctx.fill();
    };

    // Draws ONLY the new segments [from, to) — never re-draws previous threads.
    const drawSegmentRange = (from: number, to: number) => {
      if (to <= from) return;
      const scale = width / REFERENCE_SIZE;
      const opacity = width < 380 ? 0.21 : 0.24;
      ctx.strokeStyle = `rgba(17, 17, 17, ${opacity})`;
      ctx.lineWidth = Math.max(0.32, 0.9 * scale);
      ctx.beginPath();
      for (let s = from; s < to; s++) {
        const a = pins[HERO_THREAD_ORDER[s]];
        const b = pins[HERO_THREAD_ORDER[s + 1]];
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

      const targetDrawn = targetSegmentsForElapsed(elapsed);
      if (targetDrawn > drawn) {
        drawSegmentRange(drawn, targetDrawn);
        drawn = targetDrawn;
      }

      if (drawn < TOTAL_SEGMENTS) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
        onPhaseChange?.('holding');
        if (hasRealPortrait) {
          holdTimeout = window.setTimeout(() => {
            if (disposed) return;
            onPhaseChange?.('fading');
            setFadedOut(true);
            doneTimeout = window.setTimeout(() => {
              if (!disposed) onPhaseChange?.('done');
            }, FADE_DURATION_MS);
          }, HOLD_BEFORE_FADE_MS);
        } else {
          onPhaseChange?.('done');
        }
      }
    };

    const startLoop = () => {
      if (!disposed && !rafId && drawn < TOTAL_SEGMENTS && isVisible) {
        lastTimestamp = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onResize = () => {
      const currentDrawn = drawn;
      setupSize();
      drawBase();
      drawSegmentRange(0, currentDrawn);
    };

    // Draw the first 150 threads IMMEDIATELY so the circle is never empty on load.
    setupSize();
    drawBase();
    if (reduced) {
      drawSegmentRange(0, TOTAL_SEGMENTS);
      drawn = TOTAL_SEGMENTS;
      onPhaseChange?.('done');
      return;
    }
    drawSegmentRange(0, INITIAL_THREADS);
    drawn = INITIAL_THREADS;

    const observer =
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

    return () => {
      disposed = true;
      observer?.disconnect();
      window.removeEventListener('resize', onResize);
      if (rafId) window.cancelAnimationFrame(rafId);
      if (holdTimeout) window.clearTimeout(holdTimeout);
      if (doneTimeout) window.clearTimeout(doneTimeout);
    };
  }, [hasRealPortrait, replayKey]);

  return (
    <div
      ref={containerRef}
      className={`absolute inset-0 w-full h-full rounded-full overflow-hidden bg-surface transition-opacity duration-[1200ms] ease-in-out pointer-events-none ${
        fadedOut ? 'opacity-0' : 'opacity-100'
      }`}
      aria-hidden={fadedOut}
    >
      <canvas
        ref={canvasRef}
        className="w-full h-full block rounded-full"
        aria-label="Circular black thread portrait weaving between 288 pins"
        role="img"
      />
    </div>
  );
}

function heightOrWidth(size: number): number {
  return size;
}
