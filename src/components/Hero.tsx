import { useEffect, useRef, useState } from 'react';
import { HERO, SITE } from '../content';
import { PrimaryLinkButton } from './Buttons';
import { HeroThreadCanvas } from './HeroThreadCanvas';
import { hasLocalImage, ImageSlot } from './ImageSlot';
import { ThreadUnderline } from './ThreadMotif';

function ReplayIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5" />
    </svg>
  );
}

export function Hero() {
  const hasRealPortrait = hasLocalImage(HERO.image.file);
  const [replayKey, setReplayKey] = useState(0);
  const [isDone, setIsDone] = useState(false);
  const [isInView, setIsInView] = useState(true);
  const portraitRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = portraitRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.05 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handleReplay = () => {
    setIsDone(false);
    setReplayKey((k) => k + 1);
  };

  return (
    <section
      id="top"
      className="w-full max-w-[1200px] mx-auto px-page-margin pt-0 pb-2 md:pt-4 lg:pt-6 lg:pb-8 lg:min-h-[calc(100svh-84px)] grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 lg:gap-10 items-center"
    >
      {/* Headline & CTAs stay FIRST in HTML for screen readers and Google; CSS order moves portrait above on phones & tablets */}
      <div className="order-2 lg:order-1 lg:col-span-6 flex flex-col gap-2 sm:gap-gutter-md">
        <p className="hidden sm:block font-label text-label-eyebrow uppercase text-ink-muted">
          {HERO.eyebrow}
        </p>

        <h1 className="font-headline text-[30px] leading-[34px] sm:text-[42px] sm:leading-[48px] lg:text-[58px] lg:leading-[64px] tracking-[-0.6px] lg:tracking-[-1.2px] text-ink text-balance">
          {HERO.headlineStart}{' '}
          <span className="relative inline-block">
            <em className="italic font-normal">{HERO.headlineAccent}</em>
            <ThreadUnderline />
          </span>
        </h1>

        <p className="lg:hidden font-body text-[15px] leading-[21px] text-ink-muted text-pretty">
          {HERO.mobileBody}
        </p>
        <p className="hidden lg:block font-body text-body-lg text-ink-muted text-pretty max-w-[46ch]">
          {HERO.body}
        </p>

        <div className="flex flex-col sm:flex-row gap-2 sm:gap-gutter-md pt-0.5 sm:pt-gutter-xs">
          <PrimaryLinkButton
            href={SITE.whatsappOrderUrl}
            external
            className="w-full sm:w-auto sm:px-8 min-h-[48px] sm:min-h-[52px]"
          >
            {HERO.primaryCta}
          </PrimaryLinkButton>
          <a
            href={HERO.secondaryHref}
            className="hidden lg:inline-flex items-center justify-center min-h-[52px] px-8 rounded-pill border border-ink bg-transparent text-ink font-label text-label-button hover:bg-surface-warm transition-colors duration-state-change ease-state-change btn-press whitespace-nowrap"
          >
            {HERO.secondaryCta}
          </a>
        </div>

        {/* Phones & tablets: Watch Reactions + See prices side by side as compact links */}
        <div className="flex lg:hidden items-center justify-between gap-4">
          <a
            href={HERO.secondaryHref}
            className="inline-flex items-center font-label text-[14px] font-semibold text-ink underline underline-offset-4 decoration-ink-subtle min-h-[44px] whitespace-nowrap"
          >
            {HERO.secondaryCta}
          </a>
          <a
            href={HERO.sizesHref}
            className="inline-flex items-center font-label text-[14px] font-semibold text-ink underline underline-offset-4 decoration-ink-subtle min-h-[44px] whitespace-nowrap"
          >
            {HERO.sizesLink}
          </a>
        </div>

        {/* Desktop link */}
        <a
          href={HERO.sizesHref}
          className="hidden lg:inline-flex items-center gap-gutter-xs font-label text-label-button text-ink underline underline-offset-4 decoration-ink-subtle self-start pt-gutter-xs min-h-[44px]"
        >
          {HERO.sizesLink}
        </a>
      </div>

      {/* Star Circular Thread Portrait — visual order 1 on phones & tablets, right column on desktop */}
      <div className="order-1 lg:order-2 lg:col-span-6 flex flex-col items-center lg:items-end pb-3">
        <div
          ref={portraitRef}
          className={`hero-portrait-size relative aspect-square rounded-full bg-surface p-2 sm:p-3 lg:p-4 shadow-portrait border border-dashed border-ink-subtle flex items-center justify-center ${
            isDone ? 'hero-float' : ''
          } ${!isInView ? 'hero-float-paused' : ''}`}
        >
          <div className="relative w-full h-full rounded-full overflow-hidden bg-surface">
            {/* Matching 1.07x scale hides the blue/green corner border slivers all the way around while keeping face perfectly aligned */}
            <div className="relative w-full h-full scale-[1.07] origin-center">
              {hasRealPortrait && (
                <ImageSlot
                  file={HERO.image.file}
                  alt={HERO.image.alt}
                  slotLabel={HERO.image.slotLabel}
                  eager
                  className="w-full h-full rounded-full"
                />
              )}
              <HeroThreadCanvas
                hasRealPortrait={hasRealPortrait}
                replayKey={replayKey}
                onPhaseChange={(phase) => setIsDone(phase === 'done')}
              />
            </div>
          </div>

          {/* Overlaps lower white border only (never covers face, zero extra row, zero layout shift) */}
          <button
            type="button"
            onClick={handleReplay}
            aria-hidden={!isDone}
            tabIndex={isDone ? 0 : -1}
            className={`btn-press absolute -bottom-3.5 left-1/2 -translate-x-1/2 z-20 inline-flex items-center justify-center gap-1.5 min-h-[44px] h-[44px] px-4 rounded-pill bg-surface/95 border border-dashed border-ink-subtle shadow-card-tile font-label text-[13px] font-semibold text-ink hover:border-ink transition-opacity duration-500 whitespace-nowrap ${
              isDone ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
            }`}
          >
            <ReplayIcon className="w-4 h-4 shrink-0" />
            <span>{HERO.replayLabel}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
