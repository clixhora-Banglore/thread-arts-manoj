import { useEffect, useRef, useState } from 'react';
import { HERO, SITE } from '../content';
import { prefersReducedMotion } from '../utils/motion';

function supportsHoverDesktop(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return (
    window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
    window.innerWidth >= 1024
  );
}
import { PrimaryLinkButton } from './Buttons';
import { ThreadUnderline } from './ThreadMotif';

interface ConnectionInfo {
  saveData?: boolean;
}

function isDataSaverOn(): boolean {
  if (typeof navigator === 'undefined') return false;
  const conn = (navigator as Navigator & { connection?: ConnectionInfo }).connection;
  return Boolean(conn?.saveData);
}

function PlayVideoIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M8 5.5v13l10.5-6.5L8 5.5Z" />
    </svg>
  );
}

function PauseVideoIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <rect x="6.5" y="5" width="4" height="14" rx="1" />
      <rect x="13.5" y="5" width="4" height="14" rx="1" />
    </svg>
  );
}

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const leftFlankRef = useRef<HTMLDivElement>(null);
  const rightFlankRef = useRef<HTMLDivElement>(null);
  const [flanksEntered, setFlanksEntered] = useState(() => prefersReducedMotion());

  // With reduced motion or Data Saver on, keep the poster and do NOT download the video until tapped.
  const [shouldLoadVideo, setShouldLoadVideo] = useState(
    () => !prefersReducedMotion() && !isDataSaverOn(),
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [showCenterPlay, setShowCenterPlay] = useState(
    () => prefersReducedMotion() || isDataSaverOn(),
  );
  const [isControlFaded, setIsControlFaded] = useState(false);
  const userPausedRef = useRef(false);
  const inViewRef = useRef(true);

  // Desktop-only flanking photos slide in once on mount (skipped under reduced motion)
  useEffect(() => {
    if (prefersReducedMotion()) {
      setFlanksEntered(true);
      return;
    }
    const raf = window.requestAnimationFrame(() => {
      setFlanksEntered(true);
    });
    return () => window.cancelAnimationFrame(raf);
  }, []);

  // Desktop-only subtle mouse parallax on flanking photos (transform only, zero React re-renders)
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !supportsHoverDesktop() || prefersReducedMotion()) return;

    let rafId = 0;
    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;

    const tick = () => {
      curX += (targetX - curX) * 0.1;
      curY += (targetY - curY) * 0.1;

      if (leftFlankRef.current) {
        leftFlankRef.current.style.transform = `translate3d(${(curX * -12).toFixed(2)}px, ${(curY * -9).toFixed(2)}px, 0)`;
      }
      if (rightFlankRef.current) {
        rightFlankRef.current.style.transform = `translate3d(${(curX * 14).toFixed(2)}px, ${(curY * 10).toFixed(2)}px, 0)`;
      }

      if (Math.abs(targetX - curX) > 0.002 || Math.abs(targetY - curY) > 0.002) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const onMove = (event: MouseEvent) => {
      const rect = section.getBoundingClientRect();
      targetX = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width - 0.5) * 2));
      targetY = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height - 0.5) * 2));
      if (!rafId) rafId = window.requestAnimationFrame(tick);
    };

    const onLeave = () => {
      targetX = 0;
      targetY = 0;
      if (!rafId) rafId = window.requestAnimationFrame(tick);
    };

    section.addEventListener('mousemove', onMove);
    section.addEventListener('mouseleave', onLeave);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      section.removeEventListener('mousemove', onMove);
      section.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  // Fade the small mobile pause button to 40% after 2 seconds of playback; restore immediately when paused
  useEffect(() => {
    if (!isPlaying) {
      setIsControlFaded(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setIsControlFaded(true);
    }, 2000);
    return () => window.clearTimeout(timer);
  }, [isPlaying]);

  useEffect(() => {
    const video = videoRef.current;
    const frame = frameRef.current;
    if (!shouldLoadVideo || !video || !frame) return;

    let disposed = false;

    const tryPlay = () => {
      if (disposed || userPausedRef.current || !inViewRef.current) return;
      const promise = video.play();
      if (promise && typeof promise.then === 'function') {
        promise
          .then(() => {
            if (!disposed) {
              setIsPlaying(true);
              setShowCenterPlay(false);
            }
          })
          .catch(() => {
            // Autoplay blocked (e.g. battery saver / strict browser) — show poster + play button.
            if (!disposed) {
              setIsPlaying(false);
              setShowCenterPlay(true);
            }
          });
      }
    };

    const onPlay = () => {
      setIsPlaying(true);
      setShowCenterPlay(false);
    };
    const onPause = () => {
      setIsPlaying(false);
    };

    video.addEventListener('play', onPlay);
    video.addEventListener('pause', onPause);

    tryPlay();

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            ([entry]) => {
              inViewRef.current = entry.isIntersecting;
              if (entry.isIntersecting) {
                if (!userPausedRef.current) tryPlay();
              } else if (!video.paused) {
                video.pause();
              }
            },
            { threshold: 0.1 },
          )
        : null;

    observer?.observe(frame);

    return () => {
      disposed = true;
      observer?.disconnect();
      video.removeEventListener('play', onPlay);
      video.removeEventListener('pause', onPause);
    };
  }, [shouldLoadVideo]);

  const handleTogglePlayback = () => {
    if (!shouldLoadVideo) {
      // First tap under reduced motion / Data Saver: mount video and play on the user gesture.
      userPausedRef.current = false;
      setShouldLoadVideo(true);
      setShowCenterPlay(false);
      // Defer play until React attaches the video element.
      window.requestAnimationFrame(() => {
        const v = videoRef.current;
        if (!v) return;
        void v.play().catch(() => {
          setIsPlaying(false);
          setShowCenterPlay(true);
        });
      });
      return;
    }

    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      userPausedRef.current = false;
      void video
        .play()
        .then(() => {
          setIsPlaying(true);
          setShowCenterPlay(false);
        })
        .catch(() => {
          setIsPlaying(false);
          setShowCenterPlay(true);
        });
    } else {
      userPausedRef.current = true;
      video.pause();
      setIsPlaying(false);
      setShowCenterPlay(true);
    }
  };

  return (
    <section
      ref={sectionRef}
      id="top"
      className="w-full max-w-[1200px] mx-auto px-page-margin pt-1 pb-2 lg:pt-4 lg:pb-8 lg:min-h-[calc(100svh-84px)] grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-10 items-center"
    >
      {/* Headline & CTAs stay FIRST in HTML for screen readers and Google; CSS order places video above on phones & tablets */}
      <div className="order-2 lg:order-1 lg:col-span-6 flex flex-col items-center text-center lg:items-start lg:text-left gap-3 lg:gap-gutter-md">
        <p className="hidden lg:block font-label text-label-eyebrow uppercase text-ink-muted">
          {HERO.eyebrow}
        </p>

        <h1 className="font-headline text-[36px] leading-[40px] min-[380px]:text-[38px] min-[380px]:leading-[42px] sm:text-[42px] sm:leading-[48px] lg:text-[58px] lg:leading-[64px] tracking-[-0.6px] lg:tracking-[-1.2px] text-ink text-balance">
          {HERO.headlineStart}{' '}
          <span className="relative inline-block">
            <em className="italic font-normal">{HERO.headlineAccent}</em>
            <ThreadUnderline />
          </span>
        </h1>

        <p className="hero-short-hide lg:hidden font-body text-[15px] leading-[21px] text-ink-muted text-pretty max-w-[34ch]">
          {HERO.mobileBody}
        </p>
        <p className="hidden lg:block font-body text-body-lg text-ink-muted text-pretty max-w-[46ch]">
          {HERO.body}
        </p>

        <div className="w-full lg:w-auto flex flex-col lg:flex-row gap-3 lg:gap-gutter-md lg:pt-gutter-xs">
          <PrimaryLinkButton
            id="hero-order-cta"
            href={SITE.whatsappOrderUrl}
            external
            className="w-full lg:w-auto lg:px-8 min-h-[48px] sm:min-h-[52px]"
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

        {/* Phones & tablets: Watch Reactions + See prices as small links below the Order button */}
        <div className="w-full flex lg:hidden items-center justify-center gap-8">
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

      {/* Hero Video: centred 4:5 stitched card on phones/tablets (unchanged); desktop moves closer to centre with two real photos tilted behind it */}
      <div className="order-1 lg:order-2 lg:col-span-6 mx-auto lg:mx-0 flex justify-center lg:justify-center w-full">
        <div className="relative flex items-center justify-center lg:px-10 xl:px-14">
          {/* Desktop-only left flanking real photo (-6 deg, tucked behind left edge) */}
          <div
            ref={leftFlankRef}
            aria-hidden="true"
            className="hidden lg:block absolute left-[-36px] xl:left-[-52px] top-[9%] z-0 w-[156px] xl:w-[190px] pointer-events-none"
          >
            <div
              className={`bg-surface p-1.5 rounded-[16px] shadow-card-strong border border-ink-subtle/50 transition-[transform,opacity] duration-700 ease-out motion-reduce:transition-none ${
                flanksEntered
                  ? 'opacity-100 -rotate-[6deg] translate-x-0 translate-y-0'
                  : 'opacity-0 -rotate-[10deg] -translate-x-8 translate-y-4'
              }`}
            >
              <div className="aspect-[4/5] rounded-[11px] overflow-hidden bg-surface-warm">
                <img
                  src={HERO.flankingPhotos.left.src}
                  alt=""
                  loading="eager"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Desktop-only right flanking real photo (+5 deg, tucked behind right edge) */}
          <div
            ref={rightFlankRef}
            aria-hidden="true"
            className="hidden lg:block absolute right-[-30px] xl:right-[-44px] bottom-[9%] z-0 w-[148px] xl:w-[180px] pointer-events-none"
          >
            <div
              className={`bg-surface p-1.5 rounded-[16px] shadow-card-strong border border-ink-subtle/50 transition-[transform,opacity] duration-700 delay-100 ease-out motion-reduce:transition-none ${
                flanksEntered
                  ? 'opacity-100 rotate-[5deg] translate-x-0 translate-y-0'
                  : 'opacity-0 rotate-[9deg] translate-x-8 translate-y-4'
              }`}
            >
              <div className="aspect-[4/5] rounded-[11px] overflow-hidden bg-surface-warm">
                <img
                  src={HERO.flankingPhotos.right.src}
                  alt=""
                  loading="eager"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          <div
            ref={frameRef}
            className="hero-video-frame relative z-10 p-[6px] bg-surface rounded-[20px] border border-dashed border-ink-subtle shadow-card-strong lg:w-auto lg:aspect-[9/16] lg:p-2 lg:rounded-[28px] lg:shadow-portrait shrink-0"
          >
          <div className="relative w-full h-full overflow-hidden bg-surface-warm rounded-[14px] lg:rounded-[20px]">
            {/* High-priority poster always occupies the exact space first — zero layout shift, instant face */}
            <img
              src={HERO.video.poster}
              alt={HERO.video.posterAlt}
              fetchPriority="high"
              decoding="sync"
              className="absolute inset-0 w-full h-full object-cover object-[50%_42%] lg:object-center"
            />

            {/* Video is only mounted/downloaded when autoplay is allowed or user taps play */}
            {shouldLoadVideo && (
              <video
                ref={videoRef}
                src={HERO.video.src}
                poster={HERO.video.poster}
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                aria-label={HERO.video.ariaLabel}
                className="relative z-10 w-full h-full object-cover object-[50%_42%] lg:object-center block"
              />
            )}

            {/* Clear centered play trigger only when autoplay is blocked, reduced motion, or Data Saver is on */}
            {showCenterPlay && (
              <button
                type="button"
                onClick={handleTogglePlayback}
                aria-label={HERO.video.playAria}
                className="btn-press absolute inset-0 z-20 flex items-center justify-center bg-ink/15 hover:bg-ink/20 transition-colors"
              >
                <span className="w-16 h-16 rounded-full bg-surface/95 text-ink shadow-[0_8px_24px_rgba(17,17,17,0.28)] border border-ink-subtle/60 flex items-center justify-center">
                  <PlayVideoIcon className="w-7 h-7 ml-0.5" />
                </span>
              </button>
            )}

            {/* Pause/play button (>= 44x44px tap area): on phones/tablets shows a 30px circle at 10px from bottom-right (white 70% -> 40% after 2s playing); desktop keeps 44px button unchanged */}
            {!showCenterPlay && (
              <button
                type="button"
                onClick={handleTogglePlayback}
                aria-label={isPlaying ? HERO.video.pauseAria : HERO.video.playAria}
                aria-pressed={!isPlaying}
                data-faded={isPlaying && isControlFaded ? 'true' : 'false'}
                className="btn-press group absolute bottom-[3px] right-[3px] lg:bottom-3 lg:right-3 z-30 w-11 h-11 min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center focus-visible:outline-offset-0"
              >
                <span
                  className={`w-[30px] h-[30px] lg:w-11 lg:h-11 rounded-full bg-surface/70 lg:bg-surface/90 text-ink border border-ink-subtle/50 lg:border-ink-subtle/70 shadow-[0_2px_8px_rgba(17,17,17,0.16)] lg:shadow-[0_4px_12px_rgba(17,17,17,0.2)] flex items-center justify-center transition-opacity duration-300 motion-reduce:transition-none lg:group-hover:bg-surface group-hover:opacity-100 group-focus-visible:opacity-100 ${
                    isPlaying && isControlFaded ? 'opacity-40 lg:opacity-100' : 'opacity-100'
                  }`}
                >
                  {isPlaying ? (
                    <PauseVideoIcon className="w-3 h-3 lg:w-4 lg:h-4" />
                  ) : (
                    <PlayVideoIcon className="w-3 h-3 lg:w-4 lg:h-4 ml-0.5" />
                  )}
                </span>
              </button>
            )}
          </div>
        </div>
        </div>
      </div>
    </section>
  );
}
