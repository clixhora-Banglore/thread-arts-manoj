import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PROCESS } from '../content';
import { prefersReducedMotion } from '../utils/motion';
import { ThreadUnderline } from './ThreadMotif';

gsap.registerPlugin(ScrollTrigger);

const DESKTOP_WAVE_PATH =
  'M144 34C250 -44 350 112 456 34C556 -44 644 112 744 34C850 -44 950 112 1056 34';

export function Process() {
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const desktopClipRectRef = useRef<SVGRectElement>(null);
  const mobileClipRectRef = useRef<SVGRectElement>(null);
  const circleRefs = useRef<(HTMLDivElement | null)[]>([]);
  const textRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [mobileLineHeight, setMobileLineHeight] = useState(260);

  // Measure exact vertical span from circle 1 centre to circle 4 centre so the dashed line always stops at circle 4
  useEffect(() => {
    const updateLineHeight = () => {
      const c1 = circleRefs.current[0];
      const c4 = circleRefs.current[3];
      if (!c1 || !c4 || !gridRef.current) return;
      const gTop = gridRef.current.getBoundingClientRect().top;
      const r1 = c1.getBoundingClientRect();
      const r4 = c4.getBoundingClientRect();
      const startY = r1.top - gTop + r1.height / 2;
      const endY = r4.top - gTop + r4.height / 2;
      if (endY > startY) {
        setMobileLineHeight(Math.round(endY - startY));
      }
    };

    updateLineHeight();
    window.addEventListener('resize', updateLineHeight);
    const fontsReady = (document as Document & { fonts?: { ready?: Promise<unknown> } }).fonts?.ready;
    if (fontsReady) {
      void fontsReady.then(updateLineHeight);
    }
    return () => window.removeEventListener('resize', updateLineHeight);
  }, []);

  // Reveal thread from step 1 to step 4 over ~1.5s while keeping dashes intact; pop circles & fade text as reached.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const circles = circleRefs.current.filter((el): el is HTMLDivElement => el !== null);
      const texts = textRefs.current.filter((el): el is HTMLDivElement => el !== null);
      const isDesktop = window.innerWidth >= 1024;
      const clipRect = isDesktop ? desktopClipRectRef.current : mobileClipRectRef.current;

      if (clipRect) {
        gsap.set(clipRect, isDesktop ? { attr: { width: 0 } } : { attr: { height: 0 } });
      }
      gsap.set(circles, { opacity: 0, scale: 0.72 });
      gsap.set(texts, { opacity: 0, y: 10 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 80%',
          once: true,
        },
      });

      if (clipRect) {
        tl.to(
          clipRect,
          {
            attr: isDesktop ? { width: 1200 } : { height: 1200 },
            duration: 1.5,
            ease: 'power1.inOut',
          },
          0,
        );
      }

      const popTimes = [0.05, 0.48, 0.92, 1.32];
      circles.forEach((circle, i) => {
        const t = popTimes[i] ?? i * 0.4;
        tl.to(
          circle,
          {
            opacity: 1,
            scale: 1,
            duration: 0.36,
            ease: 'back.out(1.6)',
          },
          t,
        );
        if (texts[i]) {
          tl.to(
            texts[i],
            {
              opacity: 1,
              y: 0,
              duration: 0.35,
              ease: 'power2.out',
            },
            t + 0.14,
          );
        }
      });
    }, section);

    return () => ctx.revert();
    // Only run once on mount; height measurement still keeps the line exact on resize
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section
      ref={sectionRef}
      id={PROCESS.id}
      className="w-full max-w-[1200px] mx-auto px-page-margin flex flex-col gap-10 lg:gap-14"
    >
      <h2 className="font-headline text-headline-hero md:text-[44px] md:leading-[48px] text-ink text-left lg:text-center text-balance">
        {PROCESS.headlineStart}{' '}
        <span className="relative inline-block">
          <em className="italic font-normal">{PROCESS.headlineAccent}</em>
          <ThreadUnderline drawOnScroll />
        </span>
      </h2>

      <div
        ref={gridRef}
        className="relative flex flex-col gap-[30px] lg:grid lg:grid-cols-4 lg:gap-4 xl:gap-6"
      >
        {/* DESKTOP: smooth wavy dashed thread behind the 4 circles */}
        <svg
          className="hidden lg:block pointer-events-none absolute top-0 left-0 w-full h-[68px] overflow-visible z-0"
          viewBox="0 0 1200 68"
          preserveAspectRatio="none"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <clipPath id="process-wave-clip">
              <rect ref={desktopClipRectRef} x="0" y="-40" width="1200" height="148" />
            </clipPath>
          </defs>
          <path
            d={DESKTOP_WAVE_PATH}
            stroke="#B98BE0"
            strokeWidth="2"
            strokeDasharray="8 7"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            clipPath="url(#process-wave-clip)"
          />
        </svg>

        {/* PHONES & TABLETS: straight dashed thread joining circles and stopping at circle 4 */}
        <svg
          className="lg:hidden pointer-events-none absolute top-[28px] left-[27px] w-[2px] overflow-visible z-0"
          style={{ height: `${mobileLineHeight}px` }}
          viewBox={`0 0 2 ${Math.max(1, mobileLineHeight)}`}
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <clipPath id="process-vert-clip">
              <rect ref={mobileClipRectRef} x="-4" y="0" width="10" height={mobileLineHeight + 20} />
            </clipPath>
          </defs>
          <line
            x1="1"
            y1="0"
            x2="1"
            y2={mobileLineHeight}
            stroke="#B98BE0"
            strokeWidth="2"
            strokeDasharray="8 7"
            strokeLinecap="round"
            clipPath="url(#process-vert-clip)"
          />
        </svg>

        {PROCESS.steps.map((step, index) => (
          <div
            key={step.number}
            className="relative flex items-start gap-5 lg:flex-col lg:items-center lg:text-center lg:gap-5"
          >
            {/* Gradient circle: 56px phone/tablet, 68px desktop, 6px ivory ring, soft purple shadow, Manrope 600 white number */}
            <div
              ref={(el) => {
                circleRefs.current[index] = el;
              }}
              className="relative z-10 shrink-0 w-14 h-14 lg:w-[68px] lg:h-[68px] rounded-full bg-[linear-gradient(135deg,#8B2FC9_0%,#D63384_100%)] ring-[6px] ring-[#FAF6F0] shadow-[0_10px_26px_rgba(139,47,201,0.28)] flex items-center justify-center"
            >
              <span className="font-label font-semibold text-[22px] lg:text-[26px] leading-none text-white tabular-nums select-none">
                {step.number}
              </span>
            </div>

            <div
              ref={(el) => {
                textRefs.current[index] = el;
              }}
              className="flex-1 min-w-0 pt-0.5 lg:pt-0 flex flex-col gap-1.5 lg:items-center"
            >
              <h3 className="font-headline text-[21px] leading-[27px] lg:text-[19px] xl:text-[22px] lg:leading-[28px] text-ink lg:whitespace-nowrap">
                {step.title}
              </h3>
              <p className="font-body text-[16px] leading-[24px] text-[#4A4A4A] lg:max-w-[250px] text-balance">
                {step.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
