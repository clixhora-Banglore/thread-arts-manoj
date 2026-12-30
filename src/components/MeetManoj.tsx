import { MEET_MANOJ, SECTIONS } from '../content';
import { VerifiedIcon } from './Icons';
import { ImageSlot } from './ImageSlot';
import { ThreadUnderline } from './ThreadMotif';

export function MeetManoj() {
  const showPhoto = SECTIONS.showManojPhoto;

  return (
    <section className="w-full max-w-[1200px] mx-auto px-page-margin flex flex-col gap-gutter-md md:gap-gutter-lg">
      <h2
        data-reveal
        className="font-headline text-headline-hero md:text-[44px] md:leading-[48px] text-ink text-balance"
      >
        {MEET_MANOJ.headlineStart}{' '}
        <span className="relative inline-block">
          <em className="italic font-normal">{MEET_MANOJ.headlineAccent}</em>
          <ThreadUnderline drawOnScroll />
        </span>
      </h2>

      <article
        data-reveal
        className={`card-lift bg-surface rounded-card border border-dashed border-ink-subtle p-gutter-md md:p-gutter-lg shadow-card ${
          showPhoto
            ? 'grid grid-cols-1 lg:grid-cols-12 gap-gutter-md lg:gap-gutter-xl items-center'
            : 'flex flex-col gap-gutter-md'
        }`}
      >
        {showPhoto && (
          <div className="lg:col-span-5 w-full aspect-[4/3] rounded-md overflow-hidden bg-surface-warm">
            <ImageSlot
              file={MEET_MANOJ.image.file}
              alt={MEET_MANOJ.image.alt}
              slotLabel={MEET_MANOJ.image.slotLabel}
              className="w-full h-full rounded-md"
            />
          </div>
        )}

        <div className={`${showPhoto ? 'lg:col-span-7 ' : ''}flex flex-col gap-gutter-md`}>
          <p className="font-body text-body-md md:text-body-lg text-ink-muted text-pretty">
            {MEET_MANOJ.story}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-dashed border-ink-subtle">
            <span className="font-script text-script-logo text-ink">{MEET_MANOJ.signature}</span>
            <span className="inline-flex items-center gap-gutter-xs min-h-[36px] px-gutter-md rounded-pill border border-dashed border-detail-gold bg-ivory text-ink font-label text-label-button">
              <VerifiedIcon className="w-[18px] h-[18px] text-detail-gold shrink-0" />
              <span>{MEET_MANOJ.badge}</span>
            </span>
          </div>
        </div>
      </article>
    </section>
  );
}
