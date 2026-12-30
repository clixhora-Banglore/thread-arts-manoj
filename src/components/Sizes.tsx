import { SIZES } from '../content';
import { SmallBowSvg } from './Icons';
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
          const showFeaturedFrame = isSelected || (!selectedSize && Boolean(option.featured));

          return showFeaturedFrame ? (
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
              <div className="bg-surface rounded-[16px] p-gutter-lg flex flex-col gap-gutter-xs h-full">
                <div className="flex items-baseline justify-between gap-gutter-sm">
                  <h3 className="font-headline text-headline-card text-ink">{option.name}</h3>
                  <span className="font-body text-body-lg font-semibold text-ink tabular-nums whitespace-nowrap">
                    {option.price}
                  </span>
                </div>
                <p className="font-body text-body-md text-ink-muted">{option.included}</p>
                <p className="font-body text-body-md text-ink-muted">{option.delivery}</p>
              </div>
            </button>
          ) : (
            <button
              key={option.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelectSize(option.name)}
              className="btn-press card-lift bg-surface rounded-card border border-dashed border-ink-subtle p-gutter-lg shadow-card flex flex-col gap-gutter-xs h-full text-left w-full hover:border-ink-muted"
            >
              <div className="flex items-baseline justify-between gap-gutter-sm w-full">
                <h3 className="font-headline text-headline-card text-ink">{option.name}</h3>
                <span className="font-body text-body-lg font-semibold text-ink tabular-nums whitespace-nowrap">
                  {option.price}
                </span>
              </div>
              <p className="font-body text-body-md text-ink-muted">{option.included}</p>
              <p className="font-body text-body-md text-ink-muted">{option.delivery}</p>
            </button>
          );
        })}
      </div>

      <p className="font-body text-body-md text-ink-muted text-pretty">{SIZES.note}</p>
    </section>
  );
}
