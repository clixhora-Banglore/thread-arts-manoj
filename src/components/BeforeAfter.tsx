import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BEFORE_AFTER } from '../content';
import { prefersReducedMotion, runWhenIdle } from '../utils/motion';
import { GripDotsIcon } from './Icons';
import { ImageSlot } from './ImageSlot';
import { ThreadUnderline } from './ThreadMotif';

gsap.registerPlugin(ScrollTrigger);

export function BeforeAfter() {
  const [split, setSplit] = useState(50);
  const circleRef = useRef<HTMLDivElement>(null);
  const userInteractedRef = useRef(false);
  const sweepTimelineRef = useRef<gsap.core.Timeline | null>(null);

  const cancelSweep = () => {
    userInteractedRef.current = true;
    if (sweepTimelineRef.current) {
      sweepTimelineRef.current.kill();
      sweepTimelineRef.current = null;
    }
  };

  useEffect(() => {
    const el = circleRef.current;
    if (!el || prefersReducedMotion()) return;

    const proxy = { val: 50 };
    const tl = gsap.timeline({
      paused: true,
      defaults: { ease: 'power2.inOut' },
      onUpdate: () => {
        if (!userInteractedRef.current) {
          setSplit(proxy.val);
        }
      },
    });
    tl.to(proxy, { val: 72, duration: 0.45 })
      .to(proxy, { val: 28, duration: 0.65 })
      .to(proxy, { val: 50, duration: 0.45 });

    sweepTimelineRef.current = tl;

    let st: ScrollTrigger | null = null;
    const cancelIdle = runWhenIdle(() => {
      st = ScrollTrigger.create({
        trigger: el,
        start: 'top 80%',
        once: true,
        onEnter: () => {
          if (!userInteractedRef.current) {
            tl.play();
          }
        },
      });
    }, 150);

    return () => {
      cancelIdle();
      st?.kill();
      tl.kill();
      sweepTimelineRef.current = null;
    };
  }, []);

  const handleRangeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    cancelSweep();
    setSplit(Number(event.target.value));
  };

  const rightClip = `inset(0 0 0 ${split}%)`;
  const leftClip = `inset(0 ${100 - split}% 0 0)`;

  return (
    <section className="w-full max-w-[1200px] mx-auto px-page-margin flex flex-col items-center gap-gutter-md md:gap-gutter-lg text-center">
      <h2
        data-reveal
        className="font-headline text-headline-section md:text-headline-hero text-ink text-balance"
      >
        {BEFORE_AFTER.headlineStart}{' '}
        <span className="relative inline-block">
          <em className="italic font-normal">{BEFORE_AFTER.headlineAccent}</em>
          <ThreadUnderline drawOnScroll />
        </span>
      </h2>

      {/* Interactive 50/50 split circle: touch (pan-y keeps page scrolling!), mouse, and arrow keys */}
      <div
        ref={circleRef}
        className="relative w-full max-w-[296px] sm:max-w-[340px] md:max-w-[380px] aspect-square rounded-full bg-surface p-gutter-sm border border-dashed border-ink-subtle shadow-slider-circle select-none"
      >
        <div className="relative w-full h-full rounded-full overflow-hidden">
          {/* Right half: Thread portrait */}
          <div className="absolute inset-0" style={{ clipPath: rightClip }}>
            <ImageSlot
              file={BEFORE_AFTER.afterImage.file}
              alt={BEFORE_AFTER.afterImage.alt}
              slotLabel={BEFORE_AFTER.afterImage.slotLabel}
              compact
              className="w-full h-full rounded-full pl-[52%] pr-3 pt-24 justify-center"
            />
          </div>

          {/* Left half: Original photo */}
          <div className="absolute inset-0" style={{ clipPath: leftClip }}>
            <ImageSlot
              file={BEFORE_AFTER.beforeImage.file}
              alt={BEFORE_AFTER.beforeImage.alt}
              slotLabel={BEFORE_AFTER.beforeImage.slotLabel}
              compact
              className="w-full h-full rounded-full pr-[52%] pl-3 pt-24 justify-center bg-[#EDE7DE]"
            />
          </div>

          {/* Subtle half labels */}
          <span
            className="pointer-events-none absolute top-10 left-[30%] -translate-x-1/2 rounded-pill bg-surface/95 border border-ink-subtle/80 px-2.5 py-0.5 font-label text-[11px] font-semibold uppercase tracking-wider text-ink transition-opacity duration-150"
            style={{ opacity: split < 22 ? 0 : 1 }}
          >
            {BEFORE_AFTER.leftLabel}
          </span>
          <span
            className="pointer-events-none absolute top-10 left-[70%] -translate-x-1/2 rounded-pill bg-ink/90 px-2.5 py-0.5 font-label text-[11px] font-semibold uppercase tracking-wider text-on-ink transition-opacity duration-150"
            style={{ opacity: split > 78 ? 0 : 1 }}
          >
            {BEFORE_AFTER.rightLabel}
          </span>

          {/* Divider line & handle */}
          <div
            className="absolute top-0 bottom-0 -translate-x-1/2 w-0.5 bg-surface shadow-[0_0_8px_rgba(17,17,17,0.35)] pointer-events-none z-10"
            style={{ left: `${split}%` }}
            aria-hidden="true"
          >
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-surface border border-ink flex items-center justify-center shadow-[0_4px_12px_rgba(17,17,17,0.18)]">
              <GripDotsIcon className="w-4 h-4 text-ink" />
            </div>
          </div>

          {/* Accessible range overlay (supports arrow keys, mouse drag, and touch while pan-y keeps vertical scrolling free) */}
          <input
            type="range"
            min={10}
            max={90}
            step={1}
            value={Math.round(split)}
            onPointerDown={cancelSweep}
            onKeyDown={cancelSweep}
            onChange={handleRangeChange}
            aria-label="Drag or use arrow keys to compare original photo and thread art"
            className="before-after-range absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-20 m-0"
          />
        </div>
      </div>

      <p className="font-body text-body-md text-ink-muted max-w-[36ch]">
        {BEFORE_AFTER.caption}
      </p>
    </section>
  );
}
