import { REVIEWS, SITE, SIZES } from '../content';
import { prefersReducedMotion } from '../utils/motion';
import { WhatsAppIcon } from './Icons';

function SmallHeartIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 20.5s-7.2-4.6-9.4-8.8C.9 8.4 2.7 4.8 6.4 4.3c2-.3 3.9.7 5.1 2.3l.5.7.5-.7c1.2-1.6 3.1-2.6 5.1-2.3 3.7.5 5.5 4.1 3.8 7.4-2.2 4.2-9.4 8.8-9.4 8.8Z" />
    </svg>
  );
}

export function Sizes() {
  const handleScrollToReviews = (event: React.MouseEvent<HTMLAnchorElement>) => {
    const target = document.getElementById(REVIEWS.id);
    if (!target) return;
    event.preventDefault();
    const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - 24);
    window.scrollTo({
      top,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  };

  return (
    <section
      id={SIZES.id}
      className="w-full max-w-[1200px] mx-auto px-page-margin flex flex-col items-center gap-3 md:gap-5 scroll-mt-6 -my-5 md:-my-10 lg:-my-14"
    >
      {/* 1. Reviews button — immediate, zero fade/delay */}
      <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center">
        <a
          href={`#${REVIEWS.id}`}
          onClick={handleScrollToReviews}
          className="btn-press h-[40px] min-h-[40px] px-4 rounded-pill border border-ink bg-surface text-ink font-label text-[14px] font-semibold inline-flex items-center gap-1.5 hover:bg-surface-warm transition-colors whitespace-nowrap"
        >
          <SmallHeartIcon className="w-3.5 h-3.5 text-thread-magenta shrink-0" />
          <span>{SIZES.reviewsLink}</span>
        </a>
        <span className="hidden md:inline font-body text-[13px] leading-[18px] text-ink-muted whitespace-nowrap">
          {SIZES.reviewsHint}
        </span>
      </div>

      {/* 2. Highlighted section heading box — appears only once, immediate, zero fade */}
      <h2
        data-testid="prices-highlight-heading"
        className="w-fit max-w-full mx-auto rounded-[12px] bg-[#F3E8FB] border-[1.5px] border-dashed border-[#8B2FC9] py-[12px] px-[22px] font-headline font-bold text-[#6B1FA3] text-[19px] leading-[26px] md:text-[24px] md:leading-[32px] text-center md:whitespace-nowrap"
      >
        {SIZES.headlineStart}{' '}
        <br className="md:hidden" />
        {SIZES.headlineAccent}
      </h2>

      {/* 3. Plans: Phones = 3 compact horizontal rows (10px gap); Tablet/Desktop (768px+) = 3 small 210px cards side by side (20px gap) */}
      <div className="w-full md:w-auto md:max-w-[670px] mx-auto grid grid-cols-1 md:grid-cols-3 gap-[10px] md:gap-5 items-start">
        {SIZES.options.map((option) => {
          const whatsappHref = `${SITE.whatsappUrl}?text=${encodeURIComponent(option.whatsAppPrompt)}`;
          const advanceLine =
            option.priceValue !== null
              ? `${option.advanceHighlight?.title} · ${option.advanceHighlight?.subtitle}`
              : 'Custom quote on WhatsApp';

          return (
            <article
              key={option.id}
              className="w-full md:w-[210px] flex flex-row md:flex-col items-stretch md:items-start gap-3 md:gap-[7px] text-left"
            >
              {/* Photo space: 88x88 on phones (no tag); 210x210 square on tablet/desktop with top-left "24 inch" tag */}
              <div className="relative w-[88px] h-[88px] md:w-[210px] md:h-[210px] rounded-[12px] bg-[#F0E9DF] overflow-hidden shrink-0">
                {option.image.enabled && (
                  <img
                    src={option.image.src}
                    alt={option.image.alt}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover object-center"
                  />
                )}
                <span className="hidden md:inline-flex absolute top-2.5 left-2.5 z-10 items-center px-2 py-0.5 rounded-pill border border-dashed border-ink-subtle bg-surface/95 font-label text-[11px] font-semibold text-ink-muted leading-tight">
                  {option.sizeLabel}
                </span>
              </div>

              {/* Right details on phone / Below photo on tablet & desktop */}
              <div className="flex-1 min-w-0 md:w-full flex flex-col justify-between md:justify-start md:gap-[7px]">
                {/* Phone: name left + price right on line 1. Desktop: name above price. */}
                <div className="flex flex-row md:flex-col items-baseline justify-between gap-1.5 md:gap-[7px]">
                  <h3
                    className="font-headline text-[15px] min-[390px]:text-[16px] leading-[18px] md:leading-[20px] text-ink whitespace-nowrap"
                    style={{ fontVariantNumeric: 'lining-nums' }}
                  >
                    {option.name}
                  </h3>

                  <div className="flex items-baseline gap-1.5 shrink-0 whitespace-nowrap">
                    <span
                      className={`font-body font-bold text-ink ${
                        option.priceValue === null
                          ? 'text-[14px] min-[390px]:text-[15px] md:text-[18px] leading-[18px] md:leading-[22px]'
                          : 'text-[17px] md:text-[18px] leading-[18px] md:leading-[22px]'
                      }`}
                      style={{ fontVariantNumeric: 'lining-nums' }}
                    >
                      {option.price}
                    </span>
                    {option.regularPrice && (
                      <span
                        className="font-body text-[12px] md:text-[13px] leading-[16px] text-ink-muted line-through"
                        style={{ fontVariantNumeric: 'lining-nums' }}
                      >
                        {option.regularPrice}
                      </span>
                    )}
                  </div>
                </div>

                {/* Advance line: white bg, 1px solid #8B2FC9 border, #6B1FA3 bold 12px text */}
                <div
                  className="w-full h-[24px] md:h-[30px] px-2 rounded-[7px] bg-surface border border-[#8B2FC9] flex items-center justify-center font-label text-[11px] min-[390px]:text-[12px] font-bold text-[#6B1FA3] whitespace-nowrap leading-none"
                  style={{ fontVariantNumeric: 'lining-nums' }}
                >
                  {advanceLine}
                </div>

                {/* Direct WhatsApp button: 40px high, 14px text — identical across all 3 cards */}
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-press w-full h-[40px] min-h-[40px] px-3 rounded-pill bg-gradient-to-r from-thread-purple to-thread-magenta text-on-gradient font-label text-[14px] font-semibold inline-flex items-center justify-center gap-1.5 shadow-cta-primary hover:opacity-95 transition-opacity duration-state-change ease-state-change whitespace-nowrap"
                >
                  <WhatsAppIcon className="w-4 h-4 shrink-0" />
                  <span>{option.buttonLabel}</span>
                </a>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
