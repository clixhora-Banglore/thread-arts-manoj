import { useEffect, useRef, useState } from 'react';
import { REACTIONS, SITE, type ReelItem } from '../content';
import { prefersReducedMotion } from '../utils/motion';

function supportsHoverDesktop(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return (
    window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
    window.innerWidth >= 1024
  );
}
import { PlayIcon } from './Icons';
import { ImageSlot } from './ImageSlot';
import { ThreadUnderline } from './ThreadMotif';

interface ConnectionInfo {
  saveData?: boolean;
}

function isDataSaverOn(): boolean {
  if (typeof navigator === 'undefined') return false;
  const conn = (navigator as Navigator & { connection?: ConnectionInfo }).connection;
  return Boolean(conn?.saveData);
}

interface ReelCardProps {
  reel: ReelItem;
  featured?: boolean;
  allowVideo: boolean;
  isActive: boolean;
  onActivate: (id: string) => void;
  onDeactivate: (id: string) => void;
  registerCard: (id: string, el: HTMLAnchorElement | null) => void;
}

function ReelCard({
  reel,
  featured = false,
  allowVideo,
  isActive,
  onActivate,
  onDeactivate,
  registerCard,
}: ReelCardProps) {
  const cardRef = useRef<HTMLAnchorElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isNearScreen, setIsNearScreen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    registerCard(reel.id, cardRef.current);
    return () => registerCard(reel.id, null);
  }, [reel.id, registerCard]);

  // Lazy-mount the clip only when its card approaches the viewport
  useEffect(() => {
    if (!allowVideo || !reel.video || !cardRef.current) return;
    if (typeof IntersectionObserver === 'undefined') {
      setIsNearScreen(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsNearScreen(true);
          observer.disconnect();
        }
      },
      { rootMargin: '250px 0px' },
    );
    observer.observe(cardRef.current);
    return () => observer.disconnect();
  }, [allowVideo, reel.video]);

  // Play only when this card is the single active card; otherwise pause and fade back to the poster
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !allowVideo || !isNearScreen) return;

    if (isActive) {
      const p = video.play();
      if (p && typeof p.then === 'function') {
        p.then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
      }
    } else {
      video.pause();
      setIsPlaying(false);
    }
  }, [isActive, allowVideo, isNearScreen]);

  const handleDesktopEnter = () => {
    if (!allowVideo || !supportsHoverDesktop()) return;
    onActivate(reel.id);
  };

  const handleDesktopLeave = () => {
    if (!allowVideo || !supportsHoverDesktop()) return;
    onDeactivate(reel.id);
  };

  return (
    <a
      ref={cardRef}
      href={reel.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={reel.label}
      data-reel-id={reel.id}
      data-playing={isPlaying ? 'true' : 'false'}
      onMouseEnter={handleDesktopEnter}
      onMouseLeave={handleDesktopLeave}
      onFocus={handleDesktopEnter}
      onBlur={handleDesktopLeave}
      className={`card-lift group relative w-full rounded-card overflow-hidden bg-surface block ${
        featured
          ? 'aspect-[4/5] lg:aspect-auto lg:h-full lg:col-span-6 shadow-card-strong'
          : 'aspect-[4/5] shadow-card-tile'
      }`}
    >
      <ImageSlot
        file={reel.image.file}
        alt={reel.image.alt}
        slotLabel={reel.image.slotLabel}
        compact={!featured}
        className={`w-full h-full rounded-card ${featured ? '' : 'p-3'}`}
      />

      {allowVideo && isNearScreen && reel.video && (
        <video
          ref={videoRef}
          src={reel.video}
          poster={`/images/${reel.image.file}`}
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
          onPlaying={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          className={`absolute object-cover transition-opacity duration-300 motion-reduce:transition-none pointer-events-none ${
            featured
              ? 'inset-0 w-full h-full rounded-card'
              : 'inset-3 w-[calc(100%-24px)] h-[calc(100%-24px)] rounded-[12px]'
          } ${isPlaying ? 'opacity-100' : 'opacity-0'}`}
        />
      )}

      <span
        className={`absolute bottom-3 left-3 rounded-full bg-surface/95 text-ink flex items-center justify-center shadow-[0_4px_12px_rgba(17,17,17,0.2)] border border-ink-subtle/60 transition-opacity duration-200 ${
          featured ? 'w-8 h-8 md:w-10 md:h-10' : 'w-8 h-8'
        } ${isPlaying ? 'opacity-80' : 'opacity-100'}`}
        aria-hidden="true"
      >
        <PlayIcon className={featured ? 'w-4 h-4 ml-0.5' : 'w-3.5 h-3.5 ml-0.5'} />
      </span>
    </a>
  );
}

export function Reactions() {
  const featuredReel = REACTIONS.reels[0];
  const gridReels = REACTIONS.reels.slice(1);

  // Never mount/download clips under reduced motion or Data Saver
  const [allowVideo] = useState(() => !prefersReducedMotion() && !isDataSaverOn());
  const [activeReelId, setActiveReelId] = useState<string | null>(null);
  const cardElsRef = useRef<Map<string, HTMLAnchorElement>>(new Map());
  const ratiosRef = useRef<Map<string, number>>(new Map());

  const registerCard = (id: string, el: HTMLAnchorElement | null) => {
    if (el) {
      cardElsRef.current.set(id, el);
    } else {
      cardElsRef.current.delete(id);
      ratiosRef.current.delete(id);
    }
  };

  // On phones/touch devices, auto-play only the single most visible reaction card
  useEffect(() => {
    if (!allowVideo || supportsHoverDesktop() || typeof IntersectionObserver === 'undefined') return;

    const pickMostVisible = () => {
      let bestId: string | null = null;
      let bestScore = -1;
      const vpCenter = window.innerHeight / 2;

      for (const [id, ratio] of ratiosRef.current.entries()) {
        if (ratio < 0.45) continue;
        const el = cardElsRef.current.get(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        const cardCenter = rect.top + rect.height / 2;
        const centerDist = Math.abs(cardCenter - vpCenter) / Math.max(window.innerHeight, 1);
        const score = ratio - centerDist * 0.25;
        if (score > bestScore) {
          bestScore = score;
          bestId = id;
        }
      }

      setActiveReelId(bestId);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = (entry.target as HTMLElement).dataset.reelId;
          if (!id) continue;
          ratiosRef.current.set(id, entry.intersectionRatio);
        }
        pickMostVisible();
      },
      { threshold: [0, 0.25, 0.45, 0.65, 0.85, 1] },
    );

    for (const el of cardElsRef.current.values()) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, [allowVideo]);

  return (
    <section
      id={REACTIONS.id}
      className="w-full max-w-[1200px] mx-auto px-page-margin flex flex-col gap-gutter-md md:gap-gutter-lg"
    >
      <h2
        data-reveal
        className="font-headline text-headline-hero md:text-[44px] md:leading-[48px] text-ink text-balance"
      >
        {REACTIONS.headlineStart}{' '}
        <span className="relative inline-block">
          <em className="italic font-normal">{REACTIONS.headlineAccent}</em>
          <ThreadUnderline drawOnScroll />
        </span>{' '}
        {REACTIONS.headlineEnd}
      </h2>

      {/* Mobile: full-width top + 2x2 grid below. Desktop: featured left + 2x2 right. */}
      <div className="flex flex-col lg:grid lg:grid-cols-12 gap-gutter-sm md:gap-gutter-md">
        <ReelCard
          reel={featuredReel}
          featured
          allowVideo={allowVideo}
          isActive={activeReelId === featuredReel.id}
          onActivate={setActiveReelId}
          onDeactivate={(id) => setActiveReelId((cur) => (cur === id ? null : cur))}
          registerCard={registerCard}
        />

        <div className="grid grid-cols-2 gap-gutter-sm md:gap-gutter-md lg:col-span-6">
          {gridReels.map((reel) => (
            <ReelCard
              key={reel.id}
              reel={reel}
              allowVideo={allowVideo}
              isActive={activeReelId === reel.id}
              onActivate={setActiveReelId}
              onDeactivate={(id) => setActiveReelId((cur) => (cur === id ? null : cur))}
              registerCard={registerCard}
            />
          ))}
        </div>
      </div>

      <a
        href={SITE.instagramUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="font-label text-label-button text-ink underline underline-offset-4 decoration-ink-subtle self-start pt-gutter-xs min-h-[44px] inline-flex items-center"
      >
        {REACTIONS.moreLinkLabel}
      </a>
    </section>
  );
}
