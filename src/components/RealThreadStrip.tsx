import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { REAL_THREAD_STRIP } from '../content';
import { prefersReducedMotion } from '../utils/motion';

gsap.registerPlugin(ScrollTrigger);

export function RealThreadStrip() {
  const sectionRef = useRef<HTMLElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const image = imageRef.current;
    if (!section || !image || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        image,
        { scale: 1 },
        {
          scale: 1.25,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.35,
          },
        },
      );
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="real-thread-heading"
      className="w-full max-w-[1200px] mx-auto px-page-margin"
    >
      <div className="relative w-full h-[70svh] min-h-[420px] max-h-[640px] md:h-[68svh] md:min-h-[500px] md:max-h-[700px] rounded-[24px] overflow-hidden bg-ink shadow-portrait border border-dashed border-ink-subtle/60">
        <img
          ref={imageRef}
          src={REAL_THREAD_STRIP.macroSrc}
          alt={REAL_THREAD_STRIP.macroAlt}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover object-[50%_10%] md:object-[50%_14%] origin-center will-change-transform"
        />

        {/* Soft bottom gradient for crisp WCAG AA legibility without hiding the pins and crossings */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/25 to-transparent pointer-events-none"
        />

        <div className="relative z-10 h-full flex flex-col justify-end p-6 sm:p-10 md:p-14 gap-2 md:gap-3">
          <h2
            id="real-thread-heading"
            className="font-headline text-[36px] leading-[40px] sm:text-[46px] sm:leading-[52px] md:text-[58px] md:leading-[64px] tracking-[-0.8px] text-on-ink text-balance drop-shadow-[0_2px_12px_rgba(17,17,17,0.45)]"
          >
            {REAL_THREAD_STRIP.prefix}{' '}
            <em className="italic font-normal">{REAL_THREAD_STRIP.accent}</em>{' '}
            {REAL_THREAD_STRIP.suffix}
          </h2>
          <p className="font-body text-[16px] leading-[24px] sm:text-[18px] sm:leading-[27px] md:text-[20px] md:leading-[30px] text-on-ink/95 max-w-[36ch] drop-shadow-[0_1px_6px_rgba(17,17,17,0.35)]">
            {REAL_THREAD_STRIP.subtitle}
          </p>
        </div>
      </div>
    </section>
  );
}
