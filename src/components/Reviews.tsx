import { useEffect, useRef, useState } from 'react';
import { REVIEWS, type ReviewItem } from '../content';
import { prefersReducedMotion } from '../utils/motion';
import { CloseIcon } from './Icons';
import { ThreadUnderline } from './ThreadMotif';

function ChevronLeftIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M15 18l-6-6 6-6" />
    </svg>
  );
}

function ChevronRightIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M9 18l6-6-6-6" />
    </svg>
  );
}

function PauseIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <rect x="6.5" y="5" width="4" height="14" rx="1" />
      <rect x="13.5" y="5" width="4" height="14" rx="1" />
    </svg>
  );
}

function PlayMiniIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M8 5.5v13l10.5-6.5L8 5.5Z" />
    </svg>
  );
}

// 1.6x faster than earlier 38px/s smooth drift
const AUTO_SCROLL_SPEED_PX_PER_SEC = 61;

export function Reviews() {
  const [items, setItems] = useState<ReviewItem[]>([]);
  const [isPausedByUser, setIsPausedByUser] = useState(() => prefersReducedMotion());
  const [isSwiping, setIsSwiping] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const sectionRef = useRef<HTMLElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const trackARef = useRef<HTMLDivElement>(null);
  const trackBRef = useRef<HTMLDivElement>(null);
  const resumeTimerRef = useRef<number | null>(null);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);

  // Load ordered review manifest from /images/reviews/reviews.json
  useEffect(() => {
    let cancelled = false;
    fetch(REVIEWS.jsonUrl)
      .then((res) => (res.ok ? res.json() : []))
      .then((data: unknown) => {
        if (!cancelled && Array.isArray(data)) {
          setItems(data as ReviewItem[]);
        }
      })
      .catch(() => {
        // Silently stay empty if offline or missing
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Track visibility so auto-scroll runs only while the section is on screen
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.05 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Seamless infinite auto-scroll (never stops on hover!).
  // Pauses only while swiping/touching (resumes after 1s), when lightbox is open, when paused by button, off-screen, or with reduced motion.
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (
      !scroller ||
      items.length === 0 ||
      prefersReducedMotion() ||
      isPausedByUser ||
      isSwiping ||
      !isInView ||
      lightboxIndex !== null
    ) {
      return;
    }

    let rafId = 0;
    let lastTime = performance.now();
    let accum = scroller.scrollLeft;

    const tick = (now: number) => {
      const dt = Math.min(64, now - lastTime);
      lastTime = now;

      const trackA = trackARef.current;
      const trackB = trackBRef.current;
      const loopWidth =
        trackA && trackB ? trackB.offsetLeft - trackA.offsetLeft : scroller.scrollWidth / 2;

      if (loopWidth > 0) {
        accum += (dt * AUTO_SCROLL_SPEED_PX_PER_SEC) / 1000;
        if (accum >= loopWidth) {
          accum -= loopWidth;
        } else if (accum < 0) {
          accum += loopWidth;
        }
        scroller.scrollLeft = accum;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [items.length, isPausedByUser, isSwiping, isInView, lightboxIndex]);

  useEffect(() => {
    return () => {
      if (resumeTimerRef.current !== null) {
        window.clearTimeout(resumeTimerRef.current);
      }
    };
  }, []);

  // Lightbox keyboard handling and scroll lock
  useEffect(() => {
    if (lightboxIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setLightboxIndex(null);
      } else if (event.key === 'ArrowRight') {
        setLightboxIndex((i) => (i === null ? null : (i + 1) % items.length));
      } else if (event.key === 'ArrowLeft') {
        setLightboxIndex((i) => (i === null ? null : (i - 1 + items.length) % items.length));
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      lastTriggerRef.current?.focus();
    };
  }, [lightboxIndex, items.length]);

  const pauseForSwipe = () => {
    if (resumeTimerRef.current !== null) {
      window.clearTimeout(resumeTimerRef.current);
      resumeTimerRef.current = null;
    }
    setIsSwiping(true);
  };

  const scheduleResumeAfterSwipe = () => {
    if (resumeTimerRef.current !== null) {
      window.clearTimeout(resumeTimerRef.current);
    }
    // Continue 1 second after swipe finishes
    resumeTimerRef.current = window.setTimeout(() => {
      setIsSwiping(false);
    }, 1000);
  };

  const scrollByStep = (direction: -1 | 1) => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    pauseForSwipe();
    const amount = Math.round(Math.min(460, scroller.clientWidth * 0.78));
    scroller.scrollBy({
      left: direction * amount,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
    scheduleResumeAfterSwipe();
  };

  const openLightbox = (index: number, trigger: HTMLButtonElement) => {
    lastTriggerRef.current = trigger;
    setLightboxIndex(index);
  };

  const activeItem = lightboxIndex !== null ? items[lightboxIndex] : null;
  const reducedMotion = prefersReducedMotion();

  const renderTrack = (keyPrefix: string, isDuplicate: boolean) => (
    <div
      ref={isDuplicate ? trackBRef : trackARef}
      aria-hidden={isDuplicate ? true : undefined}
      className="flex shrink-0 gap-4 md:gap-5 pr-4 md:pr-5"
    >
      {items.map((item, idx) => (
        <button
          key={`${keyPrefix}-${item.src}`}
          type="button"
          tabIndex={isDuplicate ? -1 : 0}
          onClick={(e) => openLightbox(idx, e.currentTarget)}
          aria-label={
            isDuplicate
              ? undefined
              : `${REVIEWS.openImageAriaPrefix} ${idx + 1} of ${items.length}: ${item.alt}`
          }
          className="group relative h-[440px] md:h-[500px] shrink-0 bg-surface p-2 rounded-card border border-dashed border-ink-subtle shadow-card hover:border-ink-muted transition-colors focus-visible:outline-offset-2 overflow-hidden"
        >
          <img
            src={item.src}
            width={item.width}
            height={item.height}
            alt={isDuplicate ? '' : item.alt}
            loading="lazy"
            decoding="async"
            className="h-full w-auto max-w-[85vw] md:max-w-none object-contain rounded-[14px] block bg-surface-warm"
          />
        </button>
      ))}
    </div>
  );

  return (
    <section
      ref={sectionRef}
      id={REVIEWS.id}
      className="w-full flex flex-col gap-gutter-md md:gap-gutter-lg"
    >
      <div className="w-full max-w-[1200px] mx-auto px-page-margin flex items-end justify-between gap-4">
        <h2 className="font-headline text-headline-hero md:text-[44px] md:leading-[48px] text-ink text-balance">
          {REVIEWS.headlineStart}{' '}
          <span className="relative inline-block">
            <em className="italic font-normal">{REVIEWS.headlineAccent}</em>
            <ThreadUnderline drawOnScroll />
          </span>
        </h2>

        {/* Controls: pause/play on all sizes + prev/next arrows on desktop */}
        <div className="flex items-center gap-2 shrink-0">
          {!reducedMotion && (
            <button
              type="button"
              onClick={() => setIsPausedByUser((p) => !p)}
              aria-label={isPausedByUser ? REVIEWS.resumeAria : REVIEWS.pauseAria}
              aria-pressed={isPausedByUser}
              className="btn-press w-11 h-11 rounded-full bg-surface border border-dashed border-ink-subtle text-ink hover:border-ink flex items-center justify-center shadow-card"
            >
              {isPausedByUser ? (
                <PlayMiniIcon className="w-4 h-4 ml-0.5" />
              ) : (
                <PauseIcon className="w-4 h-4" />
              )}
            </button>
          )}
          <button
            type="button"
            onClick={() => scrollByStep(-1)}
            aria-label={REVIEWS.prevAria}
            className="btn-press hidden md:inline-flex w-11 h-11 rounded-full bg-surface border border-dashed border-ink-subtle text-ink hover:border-ink items-center justify-center shadow-card"
          >
            <ChevronLeftIcon className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => scrollByStep(1)}
            aria-label={REVIEWS.nextAria}
            className="btn-press hidden md:inline-flex w-11 h-11 rounded-full bg-surface border border-dashed border-ink-subtle text-ink hover:border-ink items-center justify-center shadow-card"
          >
            <ChevronRightIcon className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Seamless horizontal scroller: duplicated track gives zero gap or jump at wrap */}
      <div
        ref={scrollerRef}
        onTouchStart={pauseForSwipe}
        onTouchEnd={scheduleResumeAfterSwipe}
        onTouchCancel={scheduleResumeAfterSwipe}
        className="w-full overflow-x-auto no-scrollbar pb-2"
        aria-label="Customer review photos"
      >
        {items.length === 0 ? (
          <div className="px-page-margin">
            <div className="h-[440px] md:h-[500px] w-[300px] rounded-card border border-dashed border-ink-subtle bg-surface flex items-center justify-center px-6 text-center shrink-0">
              <p className="font-body text-body-md text-ink-muted">{REVIEWS.emptyNote}</p>
            </div>
          </div>
        ) : (
          <div className="flex w-max pl-page-margin">
            {renderTrack('a', false)}
            {!reducedMotion && renderTrack('b', true)}
          </div>
        )}
      </div>

      {/* Fullscreen lightbox modal */}
      {activeItem && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Review ${lightboxIndex + 1} of ${items.length}`}
          onClick={() => setLightboxIndex(null)}
          className="fixed inset-0 z-[70] bg-ink/95 backdrop-blur-sm flex flex-col items-center justify-center p-4 gap-4"
        >
          <div
            className="w-full max-w-[1100px] flex items-center justify-between"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="font-label text-[15px] font-semibold text-on-ink tabular-nums">
              {lightboxIndex + 1} / {items.length}
            </span>
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label={REVIEWS.closeAria}
              className="btn-press w-11 h-11 rounded-full bg-surface text-ink flex items-center justify-center shadow-card-strong"
            >
              <CloseIcon className="w-5 h-5" />
            </button>
          </div>

          <div
            className="relative w-full max-w-[1100px] flex-1 min-h-0 flex items-center justify-center gap-2 sm:gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() =>
                setLightboxIndex((i) => (i === null ? null : (i - 1 + items.length) % items.length))
              }
              aria-label={REVIEWS.lightboxPrevAria}
              className="btn-press shrink-0 w-11 h-11 rounded-full bg-surface text-ink flex items-center justify-center shadow-card-strong"
            >
              <ChevronLeftIcon className="w-5 h-5" />
            </button>

            <div className="flex-1 min-w-0 h-full flex items-center justify-center">
              <img
                src={activeItem.src}
                alt={activeItem.alt}
                className="max-w-full max-h-[76vh] w-auto h-auto object-contain rounded-card bg-surface shadow-portrait"
              />
            </div>

            <button
              type="button"
              onClick={() =>
                setLightboxIndex((i) => (i === null ? null : (i + 1) % items.length))
              }
              aria-label={REVIEWS.lightboxNextAria}
              className="btn-press shrink-0 w-11 h-11 rounded-full bg-surface text-ink flex items-center justify-center shadow-card-strong"
            >
              <ChevronRightIcon className="w-5 h-5" />
            </button>
          </div>

          <p
            onClick={(e) => e.stopPropagation()}
            className="font-body text-[14px] leading-[20px] text-on-ink/90 text-center max-w-[60ch]"
          >
            {activeItem.alt}
          </p>
        </div>
      )}
    </section>
  );
}
