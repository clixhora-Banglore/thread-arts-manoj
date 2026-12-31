import { REVIEWS } from '../content';
import { ThreadUnderline } from './ThreadMotif';

export function Reviews() {
  return (
    <section id={REVIEWS.id} className="w-full flex flex-col gap-gutter-md md:gap-gutter-lg">
      <div className="w-full max-w-[1200px] mx-auto px-page-margin">
        <h2
          data-reveal
          className="font-headline text-headline-hero md:text-[44px] md:leading-[48px] text-ink text-balance"
        >
          {REVIEWS.headlineStart}{' '}
          <span className="relative inline-block">
            <em className="italic font-normal">{REVIEWS.headlineAccent}</em>
            <ThreadUnderline drawOnScroll />
          </span>
        </h2>
      </div>

      {/* Horizontal swipeable row on mobile/tablet (pl-6 aligns with heading), 3-col grid on desktop */}
      <div className="w-full max-w-[1200px] mx-auto flex lg:grid lg:grid-cols-3 gap-gutter-md lg:gap-gutter-lg overflow-x-auto lg:overflow-visible no-scrollbar pl-6 pr-6 scroll-px-6 snap-x snap-mandatory lg:snap-none pb-2">
        {REVIEWS.items.map((review) => (
          <article
            key={review.id}
            data-reveal
            className="card-lift w-[290px] sm:w-[320px] lg:w-auto shrink-0 snap-start bg-surface rounded-card border border-dashed border-ink-subtle p-gutter-lg shadow-card flex flex-col justify-between gap-gutter-md min-h-[168px]"
          >
            <p className="font-body text-body-lg text-ink text-pretty">{review.quote}</p>
            <p className="font-label text-label-button text-ink-muted">{review.author}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
