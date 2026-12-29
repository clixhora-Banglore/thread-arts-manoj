import { BEFORE_AFTER } from '../content';
import { GripDotsIcon } from './Icons';
import { ImageSlot } from './ImageSlot';

export function BeforeAfter() {
  return (
    <section className="w-full max-w-[1200px] mx-auto px-page-margin flex flex-col items-center gap-gutter-md md:gap-gutter-lg text-center">
      <h2 className="font-headline text-headline-section md:text-headline-hero text-ink text-balance">
        {BEFORE_AFTER.headlineStart}{' '}
        <em className="italic font-normal">{BEFORE_AFTER.headlineAccent}</em>
      </h2>

      {/* Static 50/50 split circle (dragging added in animation stage) */}
      <div
        aria-label="Comparison preview: original photo on the left, matching thread portrait on the right"
        className="relative w-full max-w-[296px] sm:max-w-[340px] md:max-w-[380px] aspect-square rounded-full bg-surface p-gutter-sm border border-dashed border-ink-subtle shadow-slider-circle select-none"
      >
        <div className="relative w-full h-full rounded-full overflow-hidden">
          {/* Right half: Thread portrait */}
          <div
            className="absolute inset-0"
            style={{ clipPath: 'inset(0 0 0 50%)' }}
          >
            <ImageSlot
              file={BEFORE_AFTER.afterImage.file}
              alt={BEFORE_AFTER.afterImage.alt}
              slotLabel={BEFORE_AFTER.afterImage.slotLabel}
              compact
              className="w-full h-full rounded-full pl-[52%] pr-3 pt-24 justify-center"
            />
          </div>

          {/* Left half: Original photo */}
          <div
            className="absolute inset-0"
            style={{ clipPath: 'inset(0 50% 0 0)' }}
          >
            <ImageSlot
              file={BEFORE_AFTER.beforeImage.file}
              alt={BEFORE_AFTER.beforeImage.alt}
              slotLabel={BEFORE_AFTER.beforeImage.slotLabel}
              compact
              className="w-full h-full rounded-full pr-[52%] pl-3 pt-24 justify-center bg-[#EDE7DE]"
            />
          </div>

          {/* Subtle half labels */}
          <span className="pointer-events-none absolute top-10 left-[30%] -translate-x-1/2 rounded-pill bg-surface/95 border border-ink-subtle/80 px-2.5 py-0.5 font-label text-[11px] font-semibold uppercase tracking-wider text-ink">
            {BEFORE_AFTER.leftLabel}
          </span>
          <span className="pointer-events-none absolute top-10 left-[70%] -translate-x-1/2 rounded-pill bg-ink/90 px-2.5 py-0.5 font-label text-[11px] font-semibold uppercase tracking-wider text-on-ink">
            {BEFORE_AFTER.rightLabel}
          </span>

          {/* Static 50% divider line & handle */}
          <div
            className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-0.5 bg-surface shadow-[0_0_8px_rgba(17,17,17,0.35)] pointer-events-none z-10"
            aria-hidden="true"
          >
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-surface border border-ink flex items-center justify-center shadow-[0_4px_12px_rgba(17,17,17,0.18)]">
              <GripDotsIcon className="w-4 h-4 text-ink" />
            </div>
          </div>
        </div>
      </div>

      <p className="font-body text-body-md text-ink-muted max-w-[36ch]">
        {BEFORE_AFTER.caption}
      </p>
    </section>
  );
}
