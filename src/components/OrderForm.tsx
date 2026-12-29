import { ORDER_FORM } from '../content';
import { CalendarIcon, UploadPhotoIcon } from './Icons';

function StepProgress({ step, label }: { step: 1 | 2 | 3; label: string }) {
  return (
    <div className="flex flex-col gap-gutter-xs">
      <div className="flex items-center justify-between">
        <span className="font-label text-label-button text-ink">{label}</span>
        <span className="w-2 h-2 rounded-full bg-detail-gold inline-block" aria-hidden="true" />
      </div>
      <div className="grid grid-cols-3 gap-gutter-xs items-center">
        {[1, 2, 3].map((segment) =>
          segment <= step ? (
            <div key={segment} className="h-0.5 bg-thread-purple rounded-full" />
          ) : (
            <div key={segment} className="border-t border-dashed border-ink-subtle" />
          ),
        )}
      </div>
    </div>
  );
}

/**
 * Static design preview displaying all 3 order form steps side-by-side on desktop
 * and stacked on mobile. Form state, validation, photo preview, and WhatsApp
 * submission will be wired in the form logic stage.
 */
export function OrderForm() {
  const { step1, step2, step3 } = ORDER_FORM;

  return (
    <section
      id={ORDER_FORM.id}
      className="w-full max-w-[1200px] mx-auto px-page-margin flex flex-col gap-gutter-md md:gap-gutter-lg scroll-mt-6"
    >
      <div className="flex flex-col gap-gutter-sm">
        <h2 className="font-headline text-headline-hero md:text-[44px] md:leading-[48px] text-ink text-balance">
          {ORDER_FORM.headlineStart}{' '}
          <em className="italic font-normal">{ORDER_FORM.headlineAccent}</em>
        </h2>
        <p className="font-body text-[14px] leading-[22px] text-ink-muted max-w-[60ch]">
          {ORDER_FORM.stageBanner}
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-gutter-lg items-start">
        {/* STEP 1 OF 3 — Photo upload (designed to match Steps 2 & 3) */}
        <article
          aria-label="Order form preview: Step 1 of 3"
          className="bg-surface rounded-card border border-dashed border-ink-subtle p-gutter-lg shadow-card flex flex-col gap-gutter-lg"
        >
          <StepProgress step={1} label={step1.label} />

          <div className="flex flex-col items-center gap-gutter-md text-center pt-gutter-xs">
            <div className="w-52 h-52 sm:w-56 sm:h-56 rounded-full bg-ivory p-gutter-sm border border-dashed border-ink-subtle shadow-card-tile flex items-center justify-center">
              <div className="w-full h-full rounded-full border border-dashed border-ink-subtle bg-surface-warm flex flex-col items-center justify-center gap-gutter-sm p-5">
                <span className="w-11 h-11 rounded-full bg-surface border border-dashed border-ink-subtle flex items-center justify-center text-ink">
                  <UploadPhotoIcon className="w-5 h-5" />
                </span>
                <span className="font-label text-[11px] font-semibold uppercase tracking-wide text-ink-muted leading-tight">
                  {step1.slotLabel}
                </span>
              </div>
            </div>

            <div className="w-full">
              <label
                htmlFor="order-photo-preview"
                className="inline-flex items-center justify-center gap-gutter-sm w-full min-h-[52px] px-gutter-lg rounded-pill border border-ink bg-surface text-ink font-label text-label-button cursor-pointer hover:bg-surface-warm transition-colors duration-state-change ease-state-change"
              >
                <UploadPhotoIcon className="w-[18px] h-[18px]" />
                <span>{step1.uploadButton}</span>
              </label>
              <input
                id="order-photo-preview"
                type="file"
                accept="image/*"
                className="sr-only"
                disabled
              />
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <p className="font-body text-body-md text-ink-muted text-pretty">
                {ORDER_FORM.previewNote}
              </p>
              <p className="font-body text-[14px] leading-[21px] text-ink-muted/90 text-pretty">
                {step1.privacyNote}
              </p>
            </div>
          </div>

          <div className="pt-gutter-xs">
            <button
              type="button"
              className="w-full min-h-[52px] px-gutter-lg rounded-pill bg-gradient-to-r from-thread-purple to-thread-magenta text-on-gradient font-label text-label-button shadow-cta-primary"
            >
              {step1.continueButton}
            </button>
          </div>
        </article>

        {/* STEP 2 OF 3 — Order details (from stitch-export/4._order) */}
        <article
          aria-label="Order form preview: Step 2 of 3"
          className="bg-surface rounded-card border border-dashed border-ink-subtle p-gutter-lg shadow-card flex flex-col gap-gutter-lg"
        >
          <StepProgress step={2} label={step2.label} />

          {/* Circular thread preview thumbnail */}
          <div className="flex flex-col items-center gap-gutter-sm text-center">
            <div className="w-40 h-40 rounded-full bg-ivory p-gutter-sm border border-dashed border-ink-subtle shadow-card-tile">
              <div className="w-full h-full rounded-full border border-dashed border-ink-subtle bg-surface-warm flex items-center justify-center p-3">
                <span className="font-label text-[11px] font-semibold uppercase tracking-wide text-ink-muted leading-tight">
                  {step2.slotLabel}
                </span>
              </div>
            </div>
            <button
              type="button"
              className="font-label text-label-button text-ink underline underline-offset-4 decoration-ink-subtle min-h-[44px] px-gutter-md"
            >
              {step2.changePhoto}
            </button>
            <p className="font-body text-body-md text-ink-muted text-pretty">
              {ORDER_FORM.previewNote}
            </p>
          </div>

          {/* Occasion chips (matching all 6 cards + Other) */}
          <fieldset className="flex flex-col gap-gutter-sm">
            <legend className="font-label text-label-button text-ink mb-gutter-xs">
              {step2.occasionLabel}
            </legend>
            <div className="flex flex-wrap gap-gutter-xs">
              {step2.occasions.map((occasion) => {
                const selected = occasion === step2.defaultOccasion;
                return (
                  <button
                    key={occasion}
                    type="button"
                    aria-pressed={selected}
                    className={`min-h-[44px] px-3.5 rounded-pill font-label text-[15px] font-semibold leading-tight transition-colors duration-state-change ease-state-change ${
                      selected
                        ? 'border border-ink bg-ink text-on-ink'
                        : 'border border-dashed border-ink-subtle bg-ivory text-ink'
                    }`}
                  >
                    {occasion}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Size chips */}
          <fieldset className="flex flex-col gap-gutter-sm">
            <legend className="font-label text-label-button text-ink mb-gutter-xs">
              {step2.sizeLabel}
            </legend>
            <div className="flex flex-wrap gap-gutter-xs">
              {step2.sizes.map((size) => {
                const selected = size === step2.defaultSize;
                return (
                  <button
                    key={size}
                    type="button"
                    aria-pressed={selected}
                    className={`min-h-[44px] px-gutter-md rounded-pill font-label text-label-button ${
                      selected
                        ? 'border border-ink bg-ink text-on-ink'
                        : 'border border-dashed border-ink-subtle bg-ivory text-ink'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Preferred date */}
          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="preview-preferred-date" className="font-label text-label-button text-ink">
              {step2.dateLabel}
            </label>
            <div className="relative">
              <input
                id="preview-preferred-date"
                type="date"
                readOnly
                className="w-full min-h-[52px] px-gutter-md pr-10 rounded-md border border-dashed border-ink-subtle bg-ivory font-body text-body-md text-ink"
              />
              <CalendarIcon className="w-[18px] h-[18px] text-ink pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 bg-ivory" />
            </div>
          </div>

          {/* Gift message + "For You" card */}
          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="preview-gift-message" className="font-label text-label-button text-ink">
              {step2.messageLabel}
            </label>
            <div className="grid grid-cols-3 gap-gutter-sm items-stretch">
              <textarea
                id="preview-gift-message"
                rows={3}
                readOnly
                placeholder={step2.messagePlaceholder}
                className="col-span-2 p-gutter-md rounded-md border border-dashed border-ink-subtle bg-ivory font-body text-body-md text-ink placeholder:text-ink-muted resize-none"
              />
              <div className="col-span-1 rounded-md border border-dashed border-detail-gold bg-ivory p-gutter-sm flex flex-col items-center justify-center gap-gutter-xs text-center">
                <span className="w-3 h-3 rounded-full bg-ribbon-red inline-block" aria-hidden="true" />
                <span className="font-script text-script-note text-ink">{step2.giftCardScript}</span>
              </div>
            </div>
          </div>

          {/* Back & Continue */}
          <div className="grid grid-cols-2 gap-gutter-sm pt-gutter-xs">
            <button
              type="button"
              className="min-h-[52px] px-gutter-md rounded-pill bg-transparent border border-ink text-ink font-label text-label-button"
            >
              {step2.backButton}
            </button>
            <button
              type="button"
              className="min-h-[52px] px-gutter-md rounded-pill bg-gradient-to-r from-thread-purple to-thread-magenta text-on-gradient font-label text-label-button shadow-cta-primary"
            >
              {step2.continueButton}
            </button>
          </div>
        </article>

        {/* STEP 3 OF 3 — Finish & summary (from stitch-export/4c._order_step_3) */}
        <article
          aria-label="Order form preview: Step 3 of 3"
          className="bg-surface rounded-card border border-dashed border-ink-subtle p-gutter-lg shadow-card flex flex-col gap-gutter-lg"
        >
          <StepProgress step={3} label={step3.label} />

          {/* Name */}
          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="preview-customer-name" className="font-label text-label-button text-ink">
              {step3.nameLabel}
            </label>
            <input
              id="preview-customer-name"
              type="text"
              readOnly
              placeholder={step3.namePlaceholder}
              className="w-full min-h-[52px] px-gutter-md rounded-md border border-dashed border-ink-subtle bg-ivory font-body text-body-md text-ink placeholder:text-ink-muted"
            />
          </div>

          {/* City */}
          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="preview-customer-city" className="font-label text-label-button text-ink">
              {step3.cityLabel}
            </label>
            <input
              id="preview-customer-city"
              type="text"
              readOnly
              placeholder={step3.cityPlaceholder}
              className="w-full min-h-[52px] px-gutter-md rounded-md border border-dashed border-ink-subtle bg-ivory font-body text-body-md text-ink placeholder:text-ink-muted"
            />
          </div>

          {/* Order Summary Card */}
          <div className="rounded-md border border-dashed border-ink-subtle bg-ivory p-gutter-md flex flex-col gap-gutter-md">
            <div className="flex items-center gap-gutter-md">
              <div className="w-16 h-16 rounded-full bg-surface p-1 border border-dashed border-ink-subtle shrink-0 shadow-step">
                <div className="w-full h-full rounded-full border border-dashed border-ink-subtle bg-surface-warm flex items-center justify-center p-1 text-center">
                  <span className="font-label text-[9px] font-semibold uppercase text-ink-muted leading-none">
                    {step3.summarySlotLabel}
                  </span>
                </div>
              </div>
              <div className="flex flex-col gap-gutter-xs min-w-0">
                <span className="font-label text-label-eyebrow uppercase text-ink-muted">
                  {step3.summaryEyebrow}
                </span>
                <span className="font-headline text-headline-card text-ink text-balance">
                  {step3.summaryTitle}
                </span>
              </div>
            </div>

            <dl className="border-t border-dashed border-ink-subtle pt-gutter-sm flex flex-col gap-gutter-xs">
              <div className="flex items-baseline justify-between gap-gutter-sm">
                <dt className="font-body text-body-md text-ink-muted">{step3.summaryRows.occasion.label}</dt>
                <dd className="font-label text-label-button text-ink text-right">{step3.summaryRows.occasion.value}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-gutter-sm">
                <dt className="font-body text-body-md text-ink-muted">{step3.summaryRows.size.label}</dt>
                <dd className="font-label text-label-button text-ink text-right">{step3.summaryRows.size.value}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-gutter-sm">
                <dt className="font-body text-body-md text-ink-muted">{step3.summaryRows.date.label}</dt>
                <dd className="font-label text-label-button text-ink text-right tabular-nums">{step3.summaryRows.date.value}</dd>
              </div>
              <div className="flex flex-col gap-gutter-xs pt-gutter-xs border-t border-dashed border-ink-subtle">
                <dt className="font-body text-body-md text-ink-muted">{step3.summaryRows.message.label}</dt>
                <dd className="font-body text-body-md text-ink text-pretty">{step3.summaryRows.message.value}</dd>
              </div>
            </dl>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <p className="font-body text-body-md text-ink-muted text-pretty">
              {ORDER_FORM.priceNote}
            </p>
            <p className="font-body text-[14px] leading-[21px] font-semibold text-ink text-pretty">
              {ORDER_FORM.attachPhotoNote}
            </p>
          </div>

          <div className="flex flex-col gap-gutter-sm pt-gutter-xs">
            <button
              type="button"
              className="w-full min-h-[52px] px-gutter-lg rounded-pill bg-gradient-to-r from-thread-purple to-thread-magenta text-on-gradient font-label text-label-button shadow-cta-primary"
            >
              {step3.submitButton}
            </button>
            <button
              type="button"
              className="w-full min-h-[52px] px-gutter-lg rounded-pill bg-transparent border border-ink text-ink font-label text-label-button"
            >
              {step3.backButton}
            </button>
          </div>
        </article>
      </div>
    </section>
  );
}
