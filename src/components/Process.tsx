import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PROCESS } from '../content';
import { prefersReducedMotion, runWhenIdle } from '../utils/motion';
import { ImageSlot } from './ImageSlot';
import { ThreadUnderline } from './ThreadMotif';

gsap.registerPlugin(ScrollTrigger);

function ThreadCircle({ step }: { step: number }) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || prefersReducedMotion()) return;

    let tween: gsap.core.Tween | null = null;
    const cancel = runWhenIdle(() => {
      const lines = Array.from(svg.querySelectorAll('line'));
      gsap.set(lines, { strokeDasharray: 1, strokeDashoffset: 1 });
      tween = gsap.to(lines, {
        strokeDashoffset: 0,
        duration: 0.45,
        stagger: 0.08,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: svg,
          start: 'top 86%',
          once: true,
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
    <div
      className={`relative shrink-0 w-11 h-11 rounded-full bg-surface flex items-center justify-center overflow-hidden ${
        step === 4
          ? 'border border-ink shadow-step-dense'
          : 'border border-ink-subtle shadow-step'
      }`}
    >
      <svg ref={svgRef} className="absolute inset-0 w-full h-full" viewBox="0 0 44 44" fill="none" aria-hidden="true">
        {step >= 1 && (
          <>
            <line pathLength={1} x1="12" y1="6" x2="36" y2="28" stroke="#111111" strokeWidth="0.7" opacity={step === 4 ? 0.7 : 0.35 + (step - 1) * 0.1} />
            <line pathLength={1} x1="8" y1="22" x2="34" y2="10" stroke="#111111" strokeWidth="0.7" opacity={step === 4 ? 0.7 : 0.35 + (step - 1) * 0.1} />
          </>
        )}
        {step >= 2 && (
          <>
            <line pathLength={1} x1="16" y1="4" x2="28" y2="40" stroke="#111111" strokeWidth="0.7" opacity={step === 4 ? 0.7 : 0.45 + (step - 2) * 0.1} />
            <line pathLength={1} x1="4" y1="18" x2="40" y2="24" stroke="#111111" strokeWidth="0.7" opacity={step === 4 ? 0.7 : 0.45 + (step - 2) * 0.1} />
          </>
        )}
        {step >= 3 && (
          <>
            <line pathLength={1} x1="30" y1="4" x2="12" y2="40" stroke="#111111" strokeWidth="0.7" opacity={step === 4 ? 0.7 : 0.55} />
            <line pathLength={1} x1="8" y1="36" x2="38" y2="16" stroke="#111111" strokeWidth="0.7" opacity={step === 4 ? 0.7 : 0.55} />
          </>
        )}
        {step >= 4 && (
          <>
            <line pathLength={1} x1="22" y1="2" x2="22" y2="42" stroke="#111111" strokeWidth="0.8" opacity="0.7" />
            <line pathLength={1} x1="2" y1="12" x2="42" y2="30" stroke="#111111" strokeWidth="0.8" opacity="0.7" />
          </>
        )}
      </svg>
      <span className="relative font-label text-label-button text-ink tabular-nums bg-surface/85 px-1.5 rounded-full">
        {step}
      </span>
    </div>
  );
}

export function Process() {
  return (
    <section
      id={PROCESS.id}
      className="w-full max-w-[1200px] mx-auto px-page-margin flex flex-col gap-gutter-lg"
    >
      <h2
        data-reveal
        className="font-headline text-headline-hero md:text-[44px] md:leading-[48px] text-ink text-balance"
      >
        {PROCESS.headlineStart}{' '}
        <span className="relative inline-block">
          <em className="italic font-normal">{PROCESS.headlineAccent}</em>
          <ThreadUnderline drawOnScroll />
        </span>
      </h2>

      {/* Vertical timeline joined by a subtle purple thread on mobile; 2x2 grid on desktop */}
      <div className="relative flex flex-col lg:grid lg:grid-cols-2 gap-gutter-lg">
        <div
          className="lg:hidden pointer-events-none absolute left-[21px] top-6 bottom-6 w-[1.5px] bg-thread-purple/35"
          aria-hidden="true"
        />

        {PROCESS.steps.map((step) => (
          <div key={step.number} className="relative flex items-start gap-gutter-md">
            <div className="relative z-10">
              <ThreadCircle step={step.number} />
            </div>

            <article
              data-reveal
              className="card-lift flex-1 bg-surface rounded-card border border-dashed border-ink-subtle p-gutter-md shadow-card flex flex-col gap-gutter-sm h-full"
            >
              <div className="w-full aspect-[16/9] max-h-48 rounded-md overflow-hidden bg-surface-warm">
                <ImageSlot
                  file={step.image.file}
                  alt={step.image.alt}
                  slotLabel={step.image.slotLabel}
                  className="w-full h-full rounded-md"
                />
              </div>
              <h3 className="font-headline text-headline-card text-ink">{step.title}</h3>
              <p className="font-body text-body-md text-ink-muted text-pretty">
                {step.description}
              </p>
              {step.badges && step.badges.length > 0 && (
                <div className="flex flex-wrap gap-gutter-xs pt-gutter-xs">
                  {step.badges.map((badge) => (
                    <span
                      key={badge}
                      className="px-gutter-sm py-gutter-xs rounded-pill border border-dashed border-ink-subtle bg-ivory font-label text-body-md text-ink"
                    >
                      {badge}
                    </span>
                  ))}
                </div>
              )}
            </article>
          </div>
        ))}
      </div>
    </section>
  );
}
