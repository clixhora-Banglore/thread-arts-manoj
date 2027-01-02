import { useEffect, useRef, useState } from 'react';
import { ORDER_FORM } from '../content';
import {
  buildWhatsAppMessage,
  buildWhatsAppUrl,
  clampGraphemes,
  copyTextToClipboard,
  countGraphemes,
  getPortraitOption,
  getPortraitPaymentBreakdown,
  type OrderData,
} from '../utils/order';
import { WhatsAppIcon } from './Icons';

export type OrderStep = 1 | 2;

type FocusField = 'occasion' | 'size' | 'giftMessage' | 'name' | 'city';

interface OrderFormProps {
  data: OrderData;
  step: OrderStep;
  onStepChange: (step: OrderStep) => void;
  onUpdateData: (patch: Partial<OrderData>) => void;
}

function StepTabs({
  step,
  onSelectStep,
}: {
  step: OrderStep;
  onSelectStep: (target: OrderStep) => void;
}) {
  const { step1, step2 } = ORDER_FORM;
  const activeLabel = step === 1 ? step1.label : step2.label;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="font-label text-[13px] font-semibold text-ink-muted">{activeLabel}</span>
        <span className="w-2 h-2 rounded-full bg-detail-gold inline-block" aria-hidden="true" />
      </div>

      <div className="grid grid-cols-2 gap-gutter-xs" role="tablist" aria-label="Order steps">
        {([1, 2] as OrderStep[]).map((num) => {
          const isActive = step === num;
          const title = num === 1 ? step1.tabTitle : step2.tabTitle;
          return (
            <button
              key={num}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-current={isActive ? 'step' : undefined}
              onClick={() => onSelectStep(num)}
              className="flex flex-col items-start gap-1.5 min-h-[44px] text-left focus-visible:outline-offset-2 rounded-sm"
            >
              <span
                className={`font-label text-[14px] leading-tight transition-colors ${
                  isActive ? 'font-bold text-ink' : 'font-semibold text-ink-muted hover:text-ink'
                }`}
              >
                {num}. {title}
              </span>
              <span
                className={`w-full block ${
                  num <= step
                    ? 'h-[3px] bg-thread-purple rounded-full'
                    : 'h-[3px] border-t-2 border-dashed border-ink-subtle'
                }`}
                aria-hidden="true"
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function OrderForm({ data, step, onStepChange, onUpdateData }: OrderFormProps) {
  const { step1, step2 } = ORDER_FORM;
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const [pendingFocus, setPendingFocus] = useState<FocusField | null>(null);

  const cardRef = useRef<HTMLDivElement>(null);
  const stepHeadingRef = useRef<HTMLHeadingElement>(null);
  const mountedRef = useRef(false);

  const fieldRefs = {
    occasion: useRef<HTMLFieldSetElement>(null),
    size: useRef<HTMLFieldSetElement>(null),
    giftMessage: useRef<HTMLTextAreaElement>(null),
    name: useRef<HTMLInputElement>(null),
    city: useRef<HTMLInputElement>(null),
  };

  // Keep card in view and move focus either to the requested edit field or the new step heading
  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }

    if (pendingFocus) {
      const target = fieldRefs[pendingFocus].current;
      if (target) {
        target.scrollIntoView({ behavior: 'auto', block: 'center' });
        if (pendingFocus === 'occasion' || pendingFocus === 'size') {
          const firstBtn = target.querySelector<HTMLButtonElement>('button');
          firstBtn?.focus({ preventScroll: true });
        } else {
          target.focus({ preventScroll: true });
        }
      }
      setPendingFocus(null);
      return;
    }

    cardRef.current?.scrollIntoView({ behavior: 'auto', block: 'start' });
    stepHeadingRef.current?.focus({ preventScroll: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, confirmOpen]);

  useEffect(() => {
    setCopied(false);
    setCopyFailed(false);
  }, [data.occasion, data.size, data.giftMessage, data.name, data.city]);

  const goToStep = (nextStep: OrderStep) => {
    setConfirmOpen(false);
    onStepChange(nextStep);
  };

  const editField = (targetStep: OrderStep, field: FocusField) => {
    setConfirmOpen(false);
    setPendingFocus(field);
    if (step !== targetStep) {
      onStepChange(targetStep);
    } else {
      window.requestAnimationFrame(() => {
        const el = fieldRefs[field].current;
        if (el) {
          el.scrollIntoView({ behavior: 'auto', block: 'center' });
          el.focus({ preventScroll: true });
        }
        setPendingFocus(null);
      });
    }
  };

  const whatsappMessage = buildWhatsAppMessage(data);
  const whatsappUrl = buildWhatsAppUrl(data);

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(whatsappMessage);
    setCopied(ok);
    setCopyFailed(!ok);
  };

  const activeHeading = confirmOpen
    ? step2.confirmHeading
    : step === 1
      ? step1.heading
      : step2.heading;

  const hasOccasion = Boolean(data.occasion.trim());
  const hasSize = Boolean(data.size.trim());
  const hasMessage = Boolean(data.giftMessage.trim());
  const hasName = Boolean(data.name.trim());
  const hasCity = Boolean(data.city.trim());
  const hasAnyDetail = hasOccasion || hasSize || hasMessage || hasName || hasCity;

  const selectedOption = getPortraitOption(data.size);
  const paymentBreakdown = getPortraitPaymentBreakdown(data.size);

  return (
    <section
      id={ORDER_FORM.id}
      className="w-full max-w-[1200px] mx-auto px-page-margin flex flex-col gap-gutter-md md:gap-gutter-lg scroll-mt-6"
    >
      <div className="max-w-[520px] mx-auto w-full flex flex-col gap-gutter-md">
        <h2 className="font-headline text-headline-hero md:text-[44px] md:leading-[48px] text-ink text-balance">
          {ORDER_FORM.headlineStart}{' '}
          <em className="italic font-normal">{ORDER_FORM.headlineAccent}</em>
        </h2>

        <div
          ref={cardRef}
          className="scroll-mt-6 bg-surface rounded-card border border-dashed border-ink-subtle p-gutter-lg shadow-card flex flex-col gap-gutter-lg"
        >
          <StepTabs step={step} onSelectStep={goToStep} />

          <div className="flex flex-col gap-2 -mt-2">
            <h3
              ref={stepHeadingRef}
              tabIndex={-1}
              className="font-headline text-headline-card text-ink focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-thread-purple focus-visible:outline-offset-2 rounded-sm"
            >
              {activeHeading}
            </h3>

            <p className="font-body text-[14px] leading-[20px] text-ink-muted">
              {ORDER_FORM.optionalIntro}
            </p>

            <p className="rounded-md border border-dashed border-thread-purple/40 bg-ivory px-3.5 py-2.5 font-body text-[14px] leading-[20px] font-medium text-ink">
              {ORDER_FORM.photoOnWhatsAppNote}
            </p>
          </div>

          {/* STEP 1 OF 2 — Order details */}
          {step === 1 && (
            <div className="flex flex-col gap-gutter-lg">
              {/* Occasion Chips (tap again to unselect) */}
              <fieldset ref={fieldRefs.occasion} className="flex flex-col gap-gutter-sm">
                <legend className="font-label text-label-button text-ink mb-gutter-xs">
                  {step1.occasionLabel}
                </legend>
                <div className="flex flex-wrap gap-gutter-xs">
                  {step1.occasions.map((occasion) => {
                    const selected = data.occasion === occasion;
                    return (
                      <button
                        key={occasion}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => onUpdateData({ occasion: selected ? '' : occasion })}
                        className={`min-h-[44px] px-3.5 rounded-pill font-label text-[15px] font-semibold leading-tight transition-colors duration-state-change ease-state-change ${
                          selected
                            ? 'border border-ink bg-ink text-on-ink'
                            : 'border border-dashed border-ink-subtle bg-ivory text-ink hover:border-ink-muted'
                        }`}
                      >
                        {occasion}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {/* Portrait Chips (tap again to unselect) */}
              <fieldset ref={fieldRefs.size} className="flex flex-col gap-gutter-sm">
                <legend className="font-label text-label-button text-ink mb-gutter-xs">
                  {step1.sizeLabel}
                </legend>
                <div className="flex flex-wrap gap-gutter-xs">
                  {step1.sizes.map((size) => {
                    const selected = data.size === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => onUpdateData({ size: selected ? '' : size })}
                        className={`min-h-[44px] px-gutter-md rounded-pill font-label text-label-button transition-colors duration-state-change ease-state-change ${
                          selected
                            ? 'border border-ink bg-ink text-on-ink'
                            : 'border border-dashed border-ink-subtle bg-ivory text-ink hover:border-ink-muted'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {/* Gift Message + live "For You" card */}
              <div className="flex flex-col gap-gutter-xs">
                <div className="flex items-baseline justify-between gap-2">
                  <label htmlFor="gift-message" className="font-label text-label-button text-ink">
                    {step1.messageLabel}
                  </label>
                  <span className="font-body text-[13px] text-ink-muted tabular-nums">
                    {countGraphemes(data.giftMessage)}/{step1.messageMaxLength}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-gutter-sm items-stretch">
                  <textarea
                    ref={fieldRefs.giftMessage}
                    id="gift-message"
                    rows={4}
                    value={data.giftMessage}
                    onChange={(event) =>
                      onUpdateData({
                        giftMessage: clampGraphemes(event.target.value, step1.messageMaxLength),
                      })
                    }
                    placeholder={step1.messagePlaceholder}
                    className="col-span-2 p-gutter-md rounded-md border border-dashed border-ink-subtle bg-ivory font-body text-body-md text-ink placeholder:text-ink-muted focus:border-ink focus:ring-0 resize-none"
                  />
                  <div className="col-span-1 rounded-md border border-dashed border-detail-gold bg-ivory p-2.5 flex flex-col items-center justify-center gap-gutter-xs text-center overflow-hidden">
                    <span className="w-3 h-3 rounded-full bg-ribbon-red inline-block shrink-0" aria-hidden="true" />
                    <span className="font-script text-script-note text-ink leading-none">
                      {step1.giftCardScript}
                    </span>
                    {hasMessage && (
                      <p className="font-body text-[11px] leading-[15px] text-ink-muted whitespace-pre-wrap break-words line-clamp-4 w-full">
                        {data.giftMessage.trim()}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Consistent action row: Step 1 shows only "Next" */}
              <div className="flex gap-gutter-sm pt-gutter-xs">
                <button
                  type="button"
                  onClick={() => goToStep(2)}
                  className="btn-press flex-1 min-h-[52px] px-gutter-lg rounded-pill bg-gradient-to-r from-thread-purple to-thread-magenta text-on-gradient font-label text-label-button shadow-cta-primary hover:opacity-95 transition-opacity duration-state-change ease-state-change"
                >
                  {step1.nextButton}
                </button>
              </div>
            </div>
          )}

          {/* STEP 2 OF 2 — Your details & summary */}
          {step === 2 && (
            <div className="flex flex-col gap-gutter-lg">
              {!confirmOpen && (
                <>
                  {/* Name */}
                  <div className="flex flex-col gap-gutter-xs">
                    <label htmlFor="customer-name" className="font-label text-label-button text-ink">
                      {step2.nameLabel}
                    </label>
                    <input
                      ref={fieldRefs.name}
                      id="customer-name"
                      type="text"
                      autoComplete="name"
                      value={data.name}
                      onChange={(event) => onUpdateData({ name: event.target.value })}
                      placeholder={step2.namePlaceholder}
                      className="w-full min-h-[52px] px-gutter-md rounded-md border border-dashed border-ink-subtle bg-ivory font-body text-body-md text-ink placeholder:text-ink-muted focus:border-ink focus:ring-0"
                    />
                  </div>

                  {/* City */}
                  <div className="flex flex-col gap-gutter-xs">
                    <label htmlFor="customer-city" className="font-label text-label-button text-ink">
                      {step2.cityLabel}
                    </label>
                    <input
                      ref={fieldRefs.city}
                      id="customer-city"
                      type="text"
                      autoComplete="address-level2"
                      value={data.city}
                      onChange={(event) => onUpdateData({ city: event.target.value })}
                      placeholder={step2.cityPlaceholder}
                      className="w-full min-h-[52px] px-gutter-md rounded-md border border-dashed border-ink-subtle bg-ivory font-body text-body-md text-ink placeholder:text-ink-muted focus:border-ink focus:ring-0"
                    />
                  </div>
                </>
              )}

              {/* Dynamic Order Summary — shows ONLY filled-in rows */}
              <div className="rounded-md border border-dashed border-ink-subtle bg-ivory p-gutter-md flex flex-col gap-gutter-sm">
                <span className="font-label text-label-eyebrow uppercase text-ink-muted">
                  {step2.summaryEyebrow}
                </span>

                {!hasAnyDetail ? (
                  <p className="border-t border-dashed border-ink-subtle pt-gutter-sm font-body text-[14px] leading-[21px] text-ink-muted">
                    {step2.summaryEmptyState}
                  </p>
                ) : (
                  <dl className="border-t border-dashed border-ink-subtle pt-gutter-sm flex flex-col gap-2">
                    {hasOccasion && (
                      <div className="flex items-start justify-between gap-2">
                        <dt className="font-body text-[14px] text-ink-muted shrink-0">
                          {step2.summaryRows.occasion.label}
                        </dt>
                        <dd className="flex items-baseline gap-2 text-right min-w-0">
                          <span className="font-label text-[15px] font-semibold text-ink break-words">
                            {data.occasion}
                          </span>
                          <button
                            type="button"
                            onClick={() => editField(1, 'occasion')}
                            aria-label={`Edit ${step2.summaryRows.occasion.label}`}
                            className="font-label text-[13px] font-semibold text-thread-purple underline underline-offset-2 shrink-0 hover:text-ink"
                          >
                            {step2.editLinkLabel}
                          </button>
                        </dd>
                      </div>
                    )}

                    {hasSize && (
                      <div className="flex items-start justify-between gap-2">
                        <dt className="font-body text-[14px] text-ink-muted shrink-0">
                          {step2.summaryRows.size.label}
                        </dt>
                        <dd className="flex items-baseline gap-2 text-right min-w-0">
                          <span className="font-label text-[15px] font-semibold text-ink break-words">
                            {selectedOption
                              ? `${selectedOption.name}, ${selectedOption.sizeLabel}`
                              : data.size}
                          </span>
                          <button
                            type="button"
                            onClick={() => editField(1, 'size')}
                            aria-label={`Edit ${step2.summaryRows.size.label}`}
                            className="font-label text-[13px] font-semibold text-thread-purple underline underline-offset-2 shrink-0 hover:text-ink"
                          >
                            {step2.editLinkLabel}
                          </button>
                        </dd>
                      </div>
                    )}

                    {/* Price, advance, balance only if 1 Person or Couple is selected */}
                    {paymentBreakdown ? (
                      <>
                        <div className="flex items-baseline justify-between gap-2 pt-2 border-t border-dashed border-ink-subtle">
                          <dt className="font-body text-[14px] text-ink-muted min-w-0">
                            {step2.summaryRows.price.label}
                          </dt>
                          <dd className="font-label text-[15px] font-semibold text-ink text-right tabular-nums shrink-0 whitespace-nowrap">
                            {paymentBreakdown.priceLabel}
                          </dd>
                        </div>
                        <div className="flex items-baseline justify-between gap-2">
                          <dt className="font-body text-[14px] text-ink-muted min-w-0">
                            {step2.summaryRows.advance.label}
                          </dt>
                          <dd className="font-label text-[15px] font-semibold text-ink text-right tabular-nums shrink-0 whitespace-nowrap">
                            {paymentBreakdown.advanceLabel}
                          </dd>
                        </div>
                        <div className="flex items-baseline justify-between gap-2">
                          <dt className="font-body text-[14px] text-ink-muted min-w-0">
                            {step2.summaryRows.balance.label}
                          </dt>
                          <dd className="font-label text-[15px] font-semibold text-ink text-right tabular-nums shrink-0 whitespace-nowrap">
                            {paymentBreakdown.balanceLabel}
                          </dd>
                        </div>
                      </>
                    ) : selectedOption ? (
                      <div className="flex items-baseline justify-between gap-2 pt-2 border-t border-dashed border-ink-subtle">
                        <dt className="font-body text-[14px] text-ink-muted">
                          {step2.summaryRows.price.label}
                        </dt>
                        <dd className="font-label text-[15px] font-semibold text-ink text-right">
                          {step2.summaryRows.customPrice.label}
                        </dd>
                      </div>
                    ) : null}

                    {hasMessage && (
                      <div className="flex items-start justify-between gap-2 pt-2 border-t border-dashed border-ink-subtle">
                        <dt className="font-body text-[14px] text-ink-muted shrink-0">
                          {step2.summaryRows.message.label}
                        </dt>
                        <dd className="flex items-baseline gap-2 text-right min-w-0">
                          <span className="font-body text-[14px] text-ink whitespace-pre-wrap break-words">
                            {data.giftMessage.trim()}
                          </span>
                          <button
                            type="button"
                            onClick={() => editField(1, 'giftMessage')}
                            aria-label={`Edit ${step2.summaryRows.message.label}`}
                            className="font-label text-[13px] font-semibold text-thread-purple underline underline-offset-2 shrink-0 hover:text-ink"
                          >
                            {step2.editLinkLabel}
                          </button>
                        </dd>
                      </div>
                    )}

                    {hasName && (
                      <div className="flex items-start justify-between gap-2 pt-2 border-t border-dashed border-ink-subtle">
                        <dt className="font-body text-[14px] text-ink-muted shrink-0">
                          {step2.nameLabel}
                        </dt>
                        <dd className="flex items-baseline gap-2 text-right min-w-0">
                          <span className="font-label text-[15px] font-semibold text-ink break-words">
                            {data.name.trim()}
                          </span>
                          <button
                            type="button"
                            onClick={() => editField(2, 'name')}
                            aria-label={`Edit ${step2.nameLabel}`}
                            className="font-label text-[13px] font-semibold text-thread-purple underline underline-offset-2 shrink-0 hover:text-ink"
                          >
                            {step2.editLinkLabel}
                          </button>
                        </dd>
                      </div>
                    )}

                    {hasCity && (
                      <div className="flex items-start justify-between gap-2">
                        <dt className="font-body text-[14px] text-ink-muted shrink-0">
                          {step2.cityLabel}
                        </dt>
                        <dd className="flex items-baseline gap-2 text-right min-w-0">
                          <span className="font-label text-[15px] font-semibold text-ink break-words">
                            {data.city.trim()}
                          </span>
                          <button
                            type="button"
                            onClick={() => editField(2, 'city')}
                            aria-label={`Edit ${step2.cityLabel}`}
                            className="font-label text-[13px] font-semibold text-thread-purple underline underline-offset-2 shrink-0 hover:text-ink"
                          >
                            {step2.editLinkLabel}
                          </button>
                        </dd>
                      </div>
                    )}
                  </dl>
                )}
              </div>

              {!confirmOpen ? (
                <>
                  <p className="font-body text-[14px] leading-[21px] text-ink-muted text-pretty">
                    {ORDER_FORM.priceNote}
                  </p>

                  {/* Consistent side-by-side Back & Send buttons (>= 52px high) */}
                  <div className="flex gap-gutter-sm pt-gutter-xs">
                    <button
                      type="button"
                      onClick={() => goToStep(1)}
                      className="btn-press shrink-0 px-5 min-h-[52px] rounded-pill bg-transparent border border-ink text-ink font-label text-label-button hover:bg-surface-warm transition-colors duration-state-change ease-state-change"
                    >
                      {step2.backButton}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmOpen(true)}
                      className="btn-press flex-1 min-h-[52px] px-4 rounded-pill bg-gradient-to-r from-thread-purple to-thread-magenta text-on-gradient font-label text-[15px] font-semibold leading-tight shadow-cta-primary hover:opacity-95 transition-opacity duration-state-change ease-state-change text-center"
                    >
                      {step2.submitButton}
                    </button>
                  </div>
                </>
              ) : (
                <div className="flex flex-col gap-gutter-md">
                  <div
                    role="status"
                    className="rounded-md border border-dashed border-thread-purple bg-ivory p-gutter-md flex flex-col gap-1 text-center"
                  >
                    <p className="font-body text-body-md font-semibold text-ink">
                      {step2.confirmBody}
                    </p>
                    <p className="font-body text-[14px] text-ink-muted">
                      {ORDER_FORM.priceNote}
                    </p>
                  </div>

                  {/* Direct anchor so Instagram's in-app browser opens WhatsApp cleanly on tap */}
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full min-h-[52px] px-gutter-lg rounded-pill bg-gradient-to-r from-thread-purple to-thread-magenta text-on-gradient font-label text-label-button shadow-cta-primary inline-flex items-center justify-center gap-gutter-sm hover:opacity-95 transition-opacity duration-state-change ease-state-change"
                  >
                    <WhatsAppIcon className="w-[18px] h-[18px]" />
                    <span>{step2.openWhatsAppButton}</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleCopy}
                    className="w-full min-h-[52px] px-gutter-lg rounded-pill bg-surface border border-ink text-ink font-label text-label-button hover:bg-surface-warm transition-colors duration-state-change ease-state-change"
                  >
                    {copied ? step2.copiedButton : step2.copyButton}
                  </button>

                  {copyFailed && (
                    <div className="flex flex-col gap-1">
                      <p role="alert" className="font-body text-[14px] text-ribbon-red">
                        {step2.copyErrorNote}
                      </p>
                      <textarea
                        readOnly
                        rows={6}
                        value={whatsappMessage}
                        aria-label="Order details text"
                        className="w-full p-3 rounded-md border border-dashed border-ink-subtle bg-ivory font-body text-[14px] text-ink"
                      />
                    </div>
                  )}

                  <div className="flex gap-gutter-sm pt-gutter-xs">
                    <button
                      type="button"
                      onClick={() => setConfirmOpen(false)}
                      className="btn-press flex-1 min-h-[52px] px-gutter-md rounded-pill bg-transparent border border-ink text-ink font-label text-label-button hover:bg-surface-warm transition-colors duration-state-change ease-state-change"
                    >
                      {step2.editButton}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
