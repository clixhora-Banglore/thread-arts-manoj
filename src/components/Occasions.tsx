import { OCCASIONS } from '../content';
import { ImageSlot } from './ImageSlot';
import { ThreadUnderline } from './ThreadMotif';

interface OccasionsProps {
  onSelectOccasion: (chipLabel: string) => void;
}

export function Occasions({ onSelectOccasion }: OccasionsProps) {
  return (
    <section className="w-full flex flex-col gap-gutter-lg">
      <div className="w-full max-w-[1200px] mx-auto px-page-margin">
        <h2
          data-reveal
          className="font-headline text-headline-hero md:text-[44px] md:leading-[48px] text-ink text-balance"
        >
          {OCCASIONS.headlineStart}{' '}
          <span className="relative inline-block">
            <em className="italic font-normal">{OCCASIONS.headlineAccent}</em>
            <ThreadUnderline drawOnScroll />
          </span>
        </h2>
      </div>

      {/* Horizontal swipeable row on mobile/tablet (pl-6 aligns with heading), 3-column grid on desktop */}
      <div className="w-full max-w-[1200px] mx-auto flex lg:grid lg:grid-cols-3 gap-gutter-md lg:gap-gutter-lg overflow-x-auto lg:overflow-visible no-scrollbar pl-6 pr-6 scroll-px-6 snap-x snap-mandatory lg:snap-none pb-2">
        {OCCASIONS.items.map((item) => (
          <article
            key={item.id}
            data-reveal
            className="card-lift w-[220px] sm:w-[250px] lg:w-auto shrink-0 snap-start bg-surface rounded-card border border-dashed border-ink-subtle p-gutter-sm md:p-3 shadow-card flex flex-col gap-gutter-sm"
          >
            <div className="w-full aspect-[4/5] rounded-md overflow-hidden bg-surface-warm">
              <ImageSlot
                file={item.image.file}
                alt={item.image.alt}
                slotLabel={item.image.slotLabel}
                className="w-full h-full rounded-md"
              />
            </div>
            <div className="px-gutter-xs pb-gutter-xs flex flex-col gap-gutter-xs">
              <h3 className="font-headline text-headline-card text-ink">{item.title}</h3>
              <button
                type="button"
                onClick={() => onSelectOccasion(item.chipLabel)}
                className="font-label text-label-button text-ink hover:text-thread-purple transition-colors duration-state-change ease-state-change min-h-[44px] inline-flex items-center self-start text-left"
              >
                {OCCASIONS.ctaLabel}
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
