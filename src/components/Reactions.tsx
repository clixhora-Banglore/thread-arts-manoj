import { REACTIONS, SITE } from '../content';
import { PlayIcon } from './Icons';
import { ImageSlot } from './ImageSlot';
import { ThreadUnderline } from './ThreadMotif';

export function Reactions() {
  const featuredReel = REACTIONS.reels[0];
  const gridReels = REACTIONS.reels.slice(1);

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
        {/* Featured Reel 1 */}
        <a
          href={featuredReel.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={featuredReel.label}
          className="card-lift group relative w-full aspect-[4/5] lg:aspect-auto lg:h-full lg:col-span-6 rounded-card overflow-hidden bg-surface shadow-card-strong block"
        >
          <ImageSlot
            file={featuredReel.image.file}
            alt={featuredReel.image.alt}
            slotLabel={featuredReel.image.slotLabel}
            className="w-full h-full rounded-card"
          />
          <span
            className="absolute bottom-3 left-3 w-8 h-8 md:w-10 md:h-10 rounded-full bg-surface/95 text-ink flex items-center justify-center shadow-[0_4px_12px_rgba(17,17,17,0.2)] border border-ink-subtle/60"
            aria-hidden="true"
          >
            <PlayIcon className="w-4 h-4 ml-0.5" />
          </span>
        </a>

        {/* Other 4 reels in 2x2 grid */}
        <div className="grid grid-cols-2 gap-gutter-sm md:gap-gutter-md lg:col-span-6">
          {gridReels.map((reel) => (
            <a
              key={reel.id}
              href={reel.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={reel.label}
              className="card-lift group relative w-full aspect-[4/5] rounded-card overflow-hidden bg-surface shadow-card-tile block"
            >
              <ImageSlot
                file={reel.image.file}
                alt={reel.image.alt}
                slotLabel={reel.image.slotLabel}
                compact
                className="w-full h-full rounded-card p-3"
              />
              <span
                className="absolute bottom-3 left-3 w-8 h-8 rounded-full bg-surface/95 text-ink flex items-center justify-center shadow-[0_4px_12px_rgba(17,17,17,0.2)] border border-ink-subtle/60"
                aria-hidden="true"
              >
                <PlayIcon className="w-3.5 h-3.5 ml-0.5" />
              </span>
            </a>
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
