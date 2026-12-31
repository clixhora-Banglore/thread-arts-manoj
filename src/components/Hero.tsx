import { HERO, SITE } from '../content';
import { PrimaryLinkButton, SecondaryLinkButton } from './Buttons';
import { HeroThreadCanvas } from './HeroThreadCanvas';
import { hasLocalImage, ImageSlot } from './ImageSlot';
import { ThreadUnderline } from './ThreadMotif';

export function Hero() {
  const hasRealPortrait = hasLocalImage(HERO.image.file);

  return (
    <section
      id="top"
      className="w-full max-w-[1200px] mx-auto px-page-margin pt-gutter-sm pb-gutter-xs md:pt-8 md:pb-12 grid grid-cols-1 lg:grid-cols-12 gap-section lg:gap-12 items-center"
    >
      {/* Copy & CTAs — visible immediately from frame 0, never wait for animation */}
      <div className="lg:col-span-6 flex flex-col gap-gutter-md">
        <p className="font-label text-label-eyebrow uppercase text-ink-muted">
          {HERO.eyebrow}
        </p>

        <h1 className="font-headline text-headline-hero md:text-[52px] md:leading-[58px] lg:text-[60px] lg:leading-[64px] tracking-[-0.8px] lg:tracking-[-1.2px] text-ink text-balance">
          {HERO.headlineStart}{' '}
          <span className="relative inline-block">
            <em className="italic font-normal">{HERO.headlineAccent}</em>
            <ThreadUnderline />
          </span>
        </h1>

        <p className="font-body text-body-md md:text-body-lg text-ink-muted text-pretty max-w-[46ch]">
          {HERO.body}
        </p>

        <div className="flex flex-col sm:flex-row gap-gutter-sm sm:gap-gutter-md pt-gutter-xs">
          <PrimaryLinkButton href={SITE.whatsappOrderUrl} external className="sm:flex-none sm:px-8">
            {HERO.primaryCta}
          </PrimaryLinkButton>
          <SecondaryLinkButton href={HERO.secondaryHref} className="sm:flex-none sm:px-8">
            {HERO.secondaryCta}
          </SecondaryLinkButton>
        </div>

        <a
          href={HERO.sizesHref}
          className="inline-flex items-center gap-gutter-xs font-label text-label-button text-ink underline underline-offset-4 decoration-ink-subtle self-start pt-gutter-xs min-h-[44px]"
        >
          {HERO.sizesLink}
        </a>
      </div>

      {/* Focal Circular Thread Portrait (precomputed heart canvas; fades to real photo once added) */}
      <div className="lg:col-span-6 flex flex-col items-center lg:items-end">
        <div className="relative w-full max-w-[308px] sm:max-w-[360px] lg:max-w-[440px] aspect-square rounded-full bg-surface p-gutter-md md:p-5 shadow-portrait border border-dashed border-ink-subtle flex items-center justify-center">
          <div className="relative w-full h-full rounded-full overflow-hidden bg-surface">
            {hasRealPortrait && (
              <ImageSlot
                file={HERO.image.file}
                alt={HERO.image.alt}
                slotLabel={HERO.image.slotLabel}
                eager
                className="w-full h-full rounded-full"
              />
            )}
            <HeroThreadCanvas hasRealPortrait={hasRealPortrait} />
          </div>
        </div>
      </div>
    </section>
  );
}
