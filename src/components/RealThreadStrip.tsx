import { REAL_THREAD_STRIP } from '../content';
import { ImageSlot } from './ImageSlot';

export function RealThreadStrip() {
  return (
    <section className="w-full max-w-[1200px] mx-auto px-page-margin">
      <div
        data-reveal
        className="card-lift max-w-[460px] lg:mx-auto bg-surface rounded-card border border-dashed border-ink-subtle p-gutter-sm shadow-card flex items-center gap-gutter-md"
      >
        <div className="w-24 h-16 rounded-md overflow-hidden shrink-0 bg-surface-warm">
          <ImageSlot
            file={REAL_THREAD_STRIP.image.file}
            alt={REAL_THREAD_STRIP.image.alt}
            slotLabel={REAL_THREAD_STRIP.image.slotLabel}
            compact
            className="w-full h-full rounded-md"
          />
        </div>
        <p className="font-headline text-headline-card text-ink">
          {REAL_THREAD_STRIP.prefix}{' '}
          <em className="italic font-normal">{REAL_THREAD_STRIP.accent}</em>{' '}
          {REAL_THREAD_STRIP.suffix}
        </p>
      </div>
    </section>
  );
}
