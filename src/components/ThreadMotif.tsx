import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion, runWhenIdle } from '../utils/motion';

gsap.registerPlugin(ScrollTrigger);

export function ThreadUnderline({ drawOnScroll = false }: { drawOnScroll?: boolean }) {
  const pathRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    if (!drawOnScroll || prefersReducedMotion()) return;
    const path = pathRef.current;
    if (!path) return;

    let tween: gsap.core.Tween | null = null;
    const cancel = runWhenIdle(() => {
      // Uses pathLength="1" — zero getTotalLength() forced layout reflow!
      gsap.set(path, { strokeDasharray: 1, strokeDashoffset: 1 });
      tween = gsap.to(path, {
        strokeDashoffset: 0,
        duration: 0.7,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: path,
          start: 'top 90%',
          once: true,
        },
      });
    }, 150);

    return () => {
      cancel();
      tween?.scrollTrigger?.kill();
      tween?.kill();
    };
  }, [drawOnScroll]);

  return (
    <svg
      className="absolute -bottom-1 left-0 w-full h-2 pointer-events-none"
      viewBox="0 0 110 8"
      fill="none"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        ref={pathRef}
        pathLength={1}
        d="M2 5 C 30 2, 75 7, 108 3"
        stroke="#8B2FC9"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Single continuous purple thread placed strictly inside the outer right margin,
 * drawing itself as the visitor scrolls. Uses pathLength="1" (no forced reflows).
 */
export function MarginThread() {
  const svgRef = useRef<SVGSVGElement>(null);
  const pathRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    const path = pathRef.current;
    if (!svg || !path || prefersReducedMotion()) return;

    let tween: gsap.core.Tween | null = null;
    const cancel = runWhenIdle(() => {
      gsap.set(path, {
        strokeDasharray: 1,
        strokeDashoffset: 1,
      });

      tween = gsap.to(path, {
        strokeDashoffset: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: svg.parentElement,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.35,
        },
      });
    }, 150);

    return () => {
      cancel();
      tween?.scrollTrigger?.kill();
      tween?.kill();
    };
  }, []);

  return (
    <svg
      ref={svgRef}
      className="pointer-events-none absolute top-0 bottom-0 right-1.5 sm:right-2 md:right-3 w-3 h-full z-0"
      viewBox="0 0 12 1000"
      fill="none"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        ref={pathRef}
        pathLength={1}
        d="M6 0 C 8 160, 4 340, 7 520 C 9 700, 4 860, 6 1000"
        stroke="#8B2FC9"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.68"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
