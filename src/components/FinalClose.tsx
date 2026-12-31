import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { FINAL_CLOSE, SITE } from '../content';
import { prefersReducedMotion, runWhenIdle } from '../utils/motion';
import { PrimaryLinkButton } from './Buttons';
import { ThreadUnderline } from './ThreadMotif';

gsap.registerPlugin(ScrollTrigger);

export function FinalClose() {
  const sectionRef = useRef<HTMLElement>(null);
  const circleRef = useRef<SVGCircleElement>(null);
  const heartRef = useRef<SVGPathElement>(null);
  const bowGroupRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const circle = circleRef.current;
    const heart = heartRef.current;
    const bowSvg = bowGroupRef.current;
    if (!section || !circle || !heart || !bowSvg || prefersReducedMotion()) return;

    let tl: gsap.core.Timeline | null = null;
    const cancel = runWhenIdle(() => {
      const bowPaths = Array.from(bowSvg.querySelectorAll('path'));
      const bowKnot = bowSvg.querySelector('circle');

      gsap.set(circle, { opacity: 0, scale: 0.94, transformOrigin: '50% 50%' });
      gsap.set(heart, { strokeDasharray: 1, strokeDashoffset: 1 });
      gsap.set(bowPaths, { strokeDasharray: 1, strokeDashoffset: 1 });
      if (bowKnot) {
        gsap.set(bowKnot, { opacity: 0, scale: 0, transformOrigin: '50% 50%' });
      }

      tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 78%',
          once: true,
        },
      });

      tl.to(circle, { opacity: 0.85, scale: 1, duration: 0.5, ease: 'power2.out' })
        .to(heart, { strokeDashoffset: 0, duration: 1.05, ease: 'power2.inOut' }, '-=0.25')
        .to(
          bowPaths,
          { strokeDashoffset: 0, duration: 0.55, stagger: 0.08, ease: 'power2.out' },
          '-=0.15',
        );
      if (bowKnot) {
        tl.to(bowKnot, { opacity: 1, scale: 1, duration: 0.25, ease: 'back.out(1.8)' }, '-=0.15');
      }
    }, 150);

    return () => {
      cancel();
      tl?.scrollTrigger?.kill();
      tl?.kill();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="w-full bg-ink text-on-ink py-16 md:py-24 px-page-margin"
    >
      <div className="max-w-[600px] mx-auto flex flex-col items-center text-center gap-gutter-lg">
        {/* Glowing purple outline heart inside dashed purple circle + bow */}
        <div className="flex flex-col items-center">
          <svg
            viewBox="0 0 120 120"
            fill="none"
            aria-hidden="true"
            className="w-28 h-28 md:w-32 md:h-32"
          >
            <circle
              ref={circleRef}
              cx="60"
              cy="60"
              r="52"
              stroke="#8B2FC9"
              strokeWidth="1.4"
              strokeDasharray="5 5"
              opacity="0.85"
            />
            <path
              ref={heartRef}
              pathLength={1}
              d="M60 87 C 56 83, 30 66, 30 47 C 30 36, 39 29, 48 29 C 54 29, 58 33, 60 37 C 62 33, 66 29, 72 29 C 81 29, 90 36, 90 47 C 90 66, 64 83, 60 87 Z"
              stroke="url(#heart-thread-grad-close)"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="heart-glow"
            />
            <defs>
              <linearGradient
                id="heart-thread-grad-close"
                x1="30"
                y1="29"
                x2="90"
                y2="87"
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor="#B86BFF" />
                <stop offset="0.55" stopColor="#8B2FC9" />
                <stop offset="1" stopColor="#D63384" />
              </linearGradient>
            </defs>
          </svg>

          <svg
            ref={bowGroupRef}
            width="56"
            height="32"
            viewBox="0 0 56 32"
            fill="none"
            aria-hidden="true"
            className="-mt-3"
          >
            <path
              pathLength={1}
              d="M28 14 C 19 2, 4 3, 7 15 C 9 23, 21 19, 28 14 Z"
              stroke="#8B2FC9"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              pathLength={1}
              d="M28 14 C 37 2, 52 3, 49 15 C 47 23, 35 19, 28 14 Z"
              stroke="#D63384"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path pathLength={1} d="M26 16 L18 29" stroke="#8B2FC9" strokeWidth="1.8" strokeLinecap="round" />
            <path pathLength={1} d="M30 16 L38 29" stroke="#D63384" strokeWidth="1.8" strokeLinecap="round" />
            <circle cx="28" cy="14" r="3" fill="#8B2FC9" stroke="#FAF6F0" strokeWidth="1" />
          </svg>
        </div>

        <h2
          data-reveal
          className="font-headline text-headline-section md:text-[44px] md:leading-[50px] text-on-ink text-balance"
        >
          {FINAL_CLOSE.headlineStart}{' '}
          <span className="relative inline-block">
            <em className="italic font-normal">{FINAL_CLOSE.headlineAccent}</em>
            <ThreadUnderline drawOnScroll />
          </span>
        </h2>

        <p className="font-body text-body-lg text-on-ink/80">{FINAL_CLOSE.body}</p>

        <div className="flex flex-col sm:flex-row gap-gutter-sm sm:gap-gutter-md w-full sm:w-auto pt-gutter-xs">
          <PrimaryLinkButton href={SITE.whatsappOrderUrl} external className="w-full sm:w-auto sm:px-8">
            {FINAL_CLOSE.primaryCta}
          </PrimaryLinkButton>
          <a
            href={SITE.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-press inline-flex items-center justify-center min-h-[52px] px-gutter-lg rounded-pill border border-on-ink/60 text-on-ink font-label text-label-button hover:bg-on-ink/10 whitespace-nowrap"
          >
            {FINAL_CLOSE.secondaryCta}
          </a>
        </div>
      </div>
    </section>
  );
}
