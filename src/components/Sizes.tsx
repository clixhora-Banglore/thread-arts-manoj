import { SITE, SIZES } from '../content';
import { SmallBowSvg, WhatsAppIcon } from './Icons';
import { ThreadUnderline } from './ThreadMotif';

interface SizesProps {
  selectedSize: string;
  onSelectSize: (sizeName: string) => void;
}

export function Sizes({ selectedSize, onSelectSize }: SizesProps) {
  return (
    <section
      id={SIZES.id}
      className="w-full max-w-[1200px] mx-auto px-page-margin flex flex-col gap-gutter-md md:gap-gutter-lg"
    >
      <h2
        data-reveal
        className="font-headline text-headline-hero md:text-[44px] md:leading-[48px] text-ink text-balance"
      >
        {SIZES.headlineStart}{' '}
        <span className="relative inline-block">
          <em className="italic font-normal">{SIZES.headlineAccent}</em>
          <ThreadUnderline drawOnScroll />
        </span>
      </h2>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-md lg:gap-gutter-lg items-stretch">
        {SIZES.options.map((option) => {
          const isSelected = selectedSize === option.name;
          const showFeaturedBorder = isSelected || (!selectedSize && Boolean(option.featured));

          const inner = (
            <div
              className={`bg-surface ${
                showFeaturedBorder ? 'rounded-[16px]' : 'rounded-card'
              } p-gutter-lg flex flex-col gap-gutter-sm h-full justify-between`}
            >
              <div className="flex flex-col gap-gutter-xs">
                <span className="self-start inline-flex items-center px-2.5 py-0.5 rounded-pill border border-dashed border-ink-subtle bg-ivory font-label text-[12px] font-semibold text-ink-muted">
                  {option.sizeLabel}
                </span>

                <div className="flex items-baseline justify-between gap-gutter-sm pt-1">
                  <h3 className="font-headline text-headline-card text-ink">{option.name}</h3>
                  <div className="flex flex-col items-end shrink-0">
                    {option.regularPrice && (
                      <span className="font-body text-[14px] text-ink-muted line-through tabular-nums whitespace-nowrap">
                        {option.regularPrice}
                      </span>
                    )}
                    <span className="font-body text-body-lg font-semibold text-ink tabular-nums whitespace-nowrap">
                      {option.price}
                    </span>
                  </div>
                </div>

                <p className="font-body text-body-md text-ink-muted text-pretty pt-1">
                  {option.included}
                </p>
                {option.delivery && (
                  <p className="font-body text-body-md text-ink font-medium">{option.delivery}</p>
                )}
                {option.payment && (
                  <p className="font-body text-[14px] text-ink-muted">{option.payment}</p>
                )}
              </div>

              {option.opensWhatsApp && (
                <span className="inline-flex items-center gap-gutter-xs font-label text-label-button text-thread-purple pt-2">
                  <WhatsAppIcon className="w-4 h-4 shrink-0" />
                  <span>Message on WhatsApp →</span>
                </span>
              )}
            </div>
          );

          if (option.opensWhatsApp) {
            const href = option.whatsAppPrompt
              ? `${SITE.whatsappUrl}?text=${encodeURIComponent(option.whatsAppPrompt)}`
              : SITE.whatsappUrl;

            return (
              <a
                key={option.id}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-press card-lift bg-surface rounded-card border border-dashed border-ink-subtle shadow-card h-full text-left w-full block hover:border-ink-muted"
              >
                {inner}
              </a>
            );
          }

          return showFeaturedBorder ? (
            <button
              key={option.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelectSize(option.name)}
              className="btn-press card-lift relative rounded-card p-1 bg-gradient-to-r from-thread-purple to-thread-magenta shadow-featured text-left w-full h-full block"
            >
              {option.featured && (
                <div
                  className="absolute -top-3 right-5 z-10 bg-surface px-gutter-sm py-0.5 rounded-pill border border-ribbon-red flex items-center gap-gutter-xs shadow-badge"
                  aria-hidden="true"
                >
                  <SmallBowSvg />
                </div>
              )}
              {inner}
            </button>
          ) : (
            <button
              key={option.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelectSize(option.name)}
              className="btn-press card-lift bg-surface rounded-card border border-dashed border-ink-subtle shadow-card h-full text-left w-full block hover:border-ink-muted"
            >
              {inner}
            </button>
          );
        })}
      </div>

      <p className="font-body text-body-md text-ink-muted text-pretty">{SIZES.note}</p>
    </section>
  );
}
