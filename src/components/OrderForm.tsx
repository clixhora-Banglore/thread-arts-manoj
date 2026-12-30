import { useEffect, useRef, useState } from 'react';
import { ORDER_FORM } from '../content';
import {
  buildWhatsAppMessage,
  buildWhatsAppUrl,
  clampGraphemes,
  copyTextToClipboard,
  countGraphemes,
  formatDisplayDate,
  getMinDateIso,
  getPortraitOption,
  getPortraitPaymentBreakdown,
  getTooEarlyDateMessage,
  isAcceptedPhotoFile,
  isTooEarlyDate,
  LARGE_PHOTO_BYTES,
  type OrderData,
} from '../utils/order';
import { UploadPhotoIcon, WhatsAppIcon } from './Icons';

export type OrderStep = 1 | 2 | 3;

interface OrderFormProps {
  data: OrderData;
  step: OrderStep;
  onStepChange: (step: OrderStep) => void;
  onUpdateData: (patch: Partial<OrderData>) => void;
}

interface FormErrors {
  photo?: string;
  occasion?: string;
  size?: string;
  preferredDate?: string;
  name?: string;
  city?: string;
}

function StepProgress({ step, label }: { step: OrderStep; label: string }) {
  return (
    <div className="flex flex-col gap-gutter-xs">
      <div className="flex items-center justify-between">
        <span className="font-label text-label-button text-ink">{label}</span>
        <span className="w-2 h-2 rounded-full bg-detail-gold inline-block" aria-hidden="true" />
      </div>
      <div className="grid grid-cols-3 gap-gutter-xs items-center" aria-hidden="true">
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

/** Fine SVG thread-line overlay placed on top of the high-contrast B&W photo preview. */
function ThreadOverlay() {
  return (
    <svg
      className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.22]"
      viewBox="0 0 200 200"
      fill="none"
      aria-hidden="true"
    >
      <path d="M18 42L182 158M12 110L188 86M50 10L154 190M152 12L46 188M8 74L192 128M84 6L116 194M24 166L176 34M34 24L168 176" stroke="#111111" strokeWidth="0.8" />
      <path d="M4 100L196 100M100 4L100 196M14 142L186 58M58 186L142 14" stroke="#111111" strokeWidth="0.55" />
    </svg>
  );
}

function CircularPhotoPreview({
  url,
  fileName,
  failed,
  slotLabel,
  sizeClass,
  compact = false,
  onImageError,
}: {
  url: string | null;
  fileName: string;
  failed: boolean;
  slotLabel: string;
  sizeClass: string;
  compact?: boolean;
  onImageError: () => void;
}) {
  return (
    <div
      className={`${sizeClass} rounded-full bg-ivory ${
        compact ? 'p-1' : 'p-gutter-sm'
      } border border-dashed border-ink-subtle shadow-card-tile flex items-center justify-center shrink-0`}
    >
      <div className="relative w-full h-full rounded-full overflow-hidden border border-dashed border-ink-subtle bg-surface-warm flex flex-col items-center justify-center text-center">
        {url && !failed ? (
          <>
            <img
              src={url}
              alt={fileName ? `Preview of ${fileName}` : 'Uploaded portrait preview'}
              onError={onImageError}
              className="w-full h-full object-cover"
              style={{ filter: 'grayscale(1) contrast(1.35) brightness(1.05)' }}
            />
            <ThreadOverlay />
          </>
        ) : (
          <div className={`flex flex-col items-center justify-center gap-1.5 ${compact ? 'p-1.5' : 'p-4'}`}>
            {!compact && (
              <span className="w-10 h-10 rounded-full bg-surface border border-dashed border-ink-subtle flex items-center justify-center text-ink">
                <UploadPhotoIcon className="w-5 h-5" />
              </span>
            )}
            <span
              className={`font-label font-semibold uppercase tracking-wide text-ink-muted leading-tight break-words ${
                compact ? 'text-[9px]' : 'text-[11px]'
              }`}
            >
              {failed && fileName ? fileName : slotLabel}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

export function OrderForm({ data, step, onStepChange, onUpdateData }: OrderFormProps) {
  const { step1, step2, step3 } = ORDER_FORM;
  const [errors, setErrors] = useState<FormErrors>({});
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);

  const cardRef = useRef<HTMLDivElement>(null);
  const stepHeadingRef = useRef<HTMLHeadingElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const prevUrlRef = useRef<string | null>(null);
  const mountedRef = useRef(false);

  const minDateIso = getMinDateIso();

  // Revoke object URLs only when replaced or unmounted.
  useEffect(() => {
    const prev = prevUrlRef.current;
    if (prev && prev !== data.photoPreviewUrl) {
      URL.revokeObjectURL(prev);
    }
    prevUrlRef.current = data.photoPreviewUrl;
  }, [data.photoPreviewUrl]);

  useEffect(() => {
    return () => {
      if (prevUrlRef.current) {
        URL.revokeObjectURL(prevUrlRef.current);
      }
    };
  }, []);

  // Keep the card in view and move keyboard focus to the new step heading after navigation.
  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }
    cardRef.current?.scrollIntoView({ behavior: 'auto', block: 'start' });
    stepHeadingRef.current?.focus({ preventScroll: true });
  }, [step, confirmOpen]);

  // If the user edits answers after opening the confirm screen (e.g., via Occasion/Size card click), reset copied feedback.
  useEffect(() => {
    setCopied(false);
    setCopyFailed(false);
  }, [data.occasion, data.size, data.preferredDate, data.giftMessage, data.name, data.city]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Reset input value so selecting the same file again still triggers onChange.
    event.target.value = '';
    if (!file) return;

    if (!isAcceptedPhotoFile(file)) {
      setErrors((prev) => ({ ...prev, photo: step1.invalidTypeError }));
      return;
    }

    setErrors((prev) => ({ ...prev, photo: undefined }));
    const previewUrl = URL.createObjectURL(file);
    onUpdateData({
      photoFileName: file.name,
      photoPreviewUrl: previewUrl,
      photoPreviewFailed: false,
      photoIsLarge: file.size > LARGE_PHOTO_BYTES,
    });
  };

  const handleRemovePhoto = () => {
    setErrors((prev) => ({ ...prev, photo: undefined }));
    onUpdateData({
      photoFileName: '',
      photoPreviewUrl: null,
      photoPreviewFailed: false,
      photoIsLarge: false,
    });
  };

  const handlePreviewError = () => {
    onUpdateData({ photoPreviewFailed: true });
  };

  const validateStep2 = (): boolean => {
    const next: FormErrors = {};
    if (!data.occasion.trim()) next.occasion = step2.occasionRequiredError;
    if (!data.size.trim()) next.size = step2.sizeRequiredError;
    if (data.preferredDate && isTooEarlyDate(data.preferredDate)) {
      next.preferredDate = getTooEarlyDateMessage();
    }
    setErrors((prev) => ({
      ...prev,
      occasion: next.occasion,
      size: next.size,
      preferredDate: next.preferredDate,
    }));
    return Object.keys(next).length === 0;
  };

  const validateStep3 = (): boolean => {
    const step2Ok = validateStep2();
    const next: FormErrors = {};
    if (!data.name.trim()) next.name = step3.nameRequiredError;
    if (!data.city.trim()) next.city = step3.cityRequiredError;
    setErrors((prev) => ({ ...prev, name: next.name, city: next.city }));

    if (!step2Ok) {
      setConfirmOpen(false);
      onStepChange(2);
      return false;
    }
    return Object.keys(next).length === 0;
  };

  const goToStep = (nextStep: OrderStep) => {
    setConfirmOpen(false);
    onStepChange(nextStep);
  };

  const handleStep2Continue = () => {
    if (validateStep2()) {
      goToStep(3);
    }
  };

  const handleShowConfirm = () => {
    if (validateStep3()) {
      setConfirmOpen(true);
    }
  };

  const whatsappMessage = buildWhatsAppMessage(data);
  const whatsappUrl = buildWhatsAppUrl(data);

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(whatsappMessage);
    setCopied(ok);
    setCopyFailed(!ok);
  };

  const activeStepLabel =
    step === 1 ? step1.label : step === 2 ? step2.label : step3.label;
  const activeHeading =
    confirmOpen
      ? step3.confirmHeading
      : step === 1
        ? step1.heading
        : step === 2
          ? step2.heading
          : step3.heading;

  const selectedOption = getPortraitOption(data.size);
  const paymentBreakdown = getPortraitPaymentBreakdown(data.size);
  const summaryTitle = `${data.occasion || step3.summaryEmptyOccasion}\u00A0· ${data.size || step3.summaryEmptySize}`;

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
          <StepProgress step={step} label={activeStepLabel} />

          <h3
            ref={stepHeadingRef}
            tabIndex={-1}
            className="font-headline text-headline-card text-ink -mt-2 focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-thread-purple focus-visible:outline-offset-2 rounded-sm"
          >
            {activeHeading}
          </h3>

          {/* Shared hidden file input so Step 1 and Step 2 "Change photo" work seamlessly */}
          <input
            ref={fileInputRef}
            id="order-photo-input"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.jpg,.jpeg,.png,.webp,.heic,.heif"
            aria-label={step1.uploadButton}
            tabIndex={-1}
            onChange={handleFileChange}
            className="sr-only"
          />

          {/* STEP 1 OF 3 — Photo Upload */}
          {step === 1 && (
            <div className="flex flex-col items-center gap-gutter-md text-center">
              <CircularPhotoPreview
                url={data.photoPreviewUrl}
                fileName={data.photoFileName}
                failed={data.photoPreviewFailed}
                slotLabel={step1.slotLabel}
                sizeClass="w-52 h-52 sm:w-56 sm:h-56"
                onImageError={handlePreviewError}
              />

              {data.photoFileName && (
                <p className="font-body text-[14px] text-ink max-w-full truncate px-2">
                  {data.photoFileName}
                </p>
              )}

              <div className="w-full flex flex-col gap-gutter-xs">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center justify-center gap-gutter-sm w-full min-h-[52px] px-gutter-lg rounded-pill border border-ink bg-surface text-ink font-label text-label-button hover:bg-surface-warm transition-colors duration-state-change ease-state-change"
                >
                  <UploadPhotoIcon className="w-[18px] h-[18px]" />
                  <span>{data.photoFileName ? step1.changeButton : step1.uploadButton}</span>
                </button>

                {data.photoFileName && (
                  <button
                    type="button"
                    onClick={handleRemovePhoto}
                    className="font-label text-[14px] font-semibold text-ink-muted underline underline-offset-4 decoration-ink-subtle min-h-[44px] self-center px-gutter-md hover:text-ink"
                  >
                    {step1.removeButton}
                  </button>
                )}
              </div>

              {errors.photo && (
                <p role="alert" className="font-body text-[14px] leading-[21px] text-ribbon-red text-pretty">
                  {errors.photo}
                </p>
              )}

              {data.photoPreviewFailed && (
                <p role="status" className="font-body text-[14px] leading-[21px] text-ink bg-ivory border border-dashed border-ink-subtle rounded-md p-3 text-pretty">
                  {step1.previewUnavailableNote}
                </p>
              )}

              {data.photoIsLarge && !data.photoPreviewFailed && (
                <p role="status" className="font-body text-[14px] leading-[21px] text-ink-muted bg-ivory border border-dashed border-ink-subtle rounded-md p-3 text-pretty">
                  {step1.largePhotoNote}
                </p>
              )}

              <div className="flex flex-col gap-gutter-xs">
                <p className="font-body text-body-md text-ink-muted text-pretty">
                  {ORDER_FORM.previewNote}
                </p>
                <p className="font-body text-[14px] leading-[21px] text-ink-muted/90 text-pretty">
                  {step1.optionalNote} {step1.acceptedTypesNote}
                </p>
                <p className="font-body text-[14px] leading-[21px] text-ink-muted/90 text-pretty">
                  {step1.privacyNote}
                </p>
              </div>

              <div className="w-full pt-gutter-xs">
                <button
                  type="button"
                  onClick={() => goToStep(2)}
                  className="w-full min-h-[52px] px-gutter-lg rounded-pill bg-gradient-to-r from-thread-purple to-thread-magenta text-on-gradient font-label text-label-button shadow-cta-primary hover:opacity-95 transition-opacity duration-state-change ease-state-change"
                >
                  {step1.continueButton}
                </button>
              </div>
            </div>
          )}

          {/* STEP 2 OF 3 — Details */}
          {step === 2 && (
            <div className="flex flex-col gap-gutter-lg">
              <div className="flex flex-col items-center gap-gutter-sm text-center">
                <CircularPhotoPreview
                  url={data.photoPreviewUrl}
                  fileName={data.photoFileName}
                  failed={data.photoPreviewFailed}
                  slotLabel={data.photoFileName ? data.photoFileName : step2.noPhotoLabel}
                  sizeClass="w-36 h-36"
                  onImageError={handlePreviewError}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="font-label text-label-button text-ink underline underline-offset-4 decoration-ink-subtle min-h-[44px] px-gutter-md"
                >
                  {data.photoFileName ? step2.changePhoto : step2.addPhoto}
                </button>
                {errors.photo && (
                  <p role="alert" className="font-body text-[14px] leading-[21px] text-ribbon-red text-pretty">
                    {errors.photo}
                  </p>
                )}
                <p className="font-body text-body-md text-ink-muted text-pretty">
                  {ORDER_FORM.previewNote}
                </p>
              </div>

              {/* Occasion Chips */}
              <fieldset className="flex flex-col gap-gutter-sm" aria-describedby={errors.occasion ? 'occasion-error' : undefined}>
                <legend className="font-label text-label-button text-ink mb-gutter-xs">
                  {step2.occasionLabel}
                </legend>
                <div className="flex flex-wrap gap-gutter-xs">
                  {step2.occasions.map((occasion) => {
                    const selected = data.occasion === occasion;
                    return (
                      <button
                        key={occasion}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => {
                          onUpdateData({ occasion });
                          setErrors((prev) => ({ ...prev, occasion: undefined }));
                        }}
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
                {errors.occasion && (
                  <p id="occasion-error" role="alert" className="font-body text-[14px] leading-[21px] text-ribbon-red">
                    {errors.occasion}
                  </p>
                )}
              </fieldset>

              {/* Size Chips */}
              <fieldset className="flex flex-col gap-gutter-sm" aria-describedby={errors.size ? 'size-error' : undefined}>
                <legend className="font-label text-label-button text-ink mb-gutter-xs">
                  {step2.sizeLabel}
                </legend>
                <div className="flex flex-wrap gap-gutter-xs">
                  {step2.sizes.map((size) => {
                    const selected = data.size === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => {
                          onUpdateData({ size });
                          setErrors((prev) => ({ ...prev, size: undefined }));
                        }}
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
                {errors.size && (
                  <p id="size-error" role="alert" className="font-body text-[14px] leading-[21px] text-ribbon-red">
                    {errors.size}
                  </p>
                )}
              </fieldset>

              {/* Preferred Date (optional, respects minimumDaysNeeded) */}
              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="preferred-date" className="font-label text-label-button text-ink">
                  {step2.dateLabel}{' '}
                  <span className="font-body font-normal text-[14px] text-ink-muted">
                    {step2.optionalTag}
                  </span>
                </label>
                <input
                  id="preferred-date"
                  type="date"
                  min={minDateIso}
                  value={data.preferredDate}
                  aria-invalid={Boolean(errors.preferredDate)}
                  aria-describedby={
                    errors.preferredDate
                      ? 'preferred-date-error preferred-date-note'
                      : 'preferred-date-note'
                  }
                  onChange={(event) => {
                    const val = event.target.value;
                    onUpdateData({ preferredDate: val });
                    setErrors((prev) => ({
                      ...prev,
                      preferredDate: val && isTooEarlyDate(val) ? getTooEarlyDateMessage() : undefined,
                    }));
                  }}
                  className="w-full min-h-[52px] px-gutter-md rounded-md border border-dashed border-ink-subtle bg-ivory font-body text-body-md text-ink focus:border-ink focus:ring-0"
                />
                {errors.preferredDate && (
                  <p id="preferred-date-error" role="alert" className="font-body text-[14px] leading-[21px] text-ribbon-red">
                    {errors.preferredDate}
                  </p>
                )}
                <p id="preferred-date-note" className="font-body text-[13px] leading-[19px] text-ink-muted">
                  {step2.dateHelperNote}
                </p>
                <p className="font-body text-[13px] leading-[19px] text-ink-muted">
                  {step2.urgentHelperNote}
                </p>
              </div>

              {/* Gift Message + live "For You" card */}
              <div className="flex flex-col gap-gutter-xs">
                <div className="flex items-baseline justify-between gap-2">
                  <label htmlFor="gift-message" className="font-label text-label-button text-ink">
                    {step2.messageLabel}{' '}
                    <span className="font-body font-normal text-[14px] text-ink-muted">
                      {step2.optionalTag}
                    </span>
                  </label>
                  <span className="font-body text-[13px] text-ink-muted tabular-nums">
                    {countGraphemes(data.giftMessage)}/{step2.messageMaxLength}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-gutter-sm items-stretch">
                  <textarea
                    id="gift-message"
                    rows={4}
                    value={data.giftMessage}
                    onChange={(event) =>
                      onUpdateData({
                        giftMessage: clampGraphemes(event.target.value, step2.messageMaxLength),
                      })
                    }
                    placeholder={step2.messagePlaceholder}
                    className="col-span-2 p-gutter-md rounded-md border border-dashed border-ink-subtle bg-ivory font-body text-body-md text-ink placeholder:text-ink-muted focus:border-ink focus:ring-0 resize-none"
                  />
                  <div className="col-span-1 rounded-md border border-dashed border-detail-gold bg-ivory p-2.5 flex flex-col items-center justify-center gap-gutter-xs text-center overflow-hidden">
                    <span className="w-3 h-3 rounded-full bg-ribbon-red inline-block shrink-0" aria-hidden="true" />
                    <span className="font-script text-script-note text-ink leading-none">
                      {step2.giftCardScript}
                    </span>
                    {data.giftMessage.trim() && (
                      <p className="font-body text-[11px] leading-[15px] text-ink-muted whitespace-pre-wrap break-words line-clamp-4 w-full">
                        {data.giftMessage.trim()}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-gutter-sm pt-gutter-xs">
                <button
                  type="button"
                  onClick={() => goToStep(1)}
                  className="min-h-[52px] px-gutter-md rounded-pill bg-transparent border border-ink text-ink font-label text-label-button hover:bg-surface-warm transition-colors duration-state-change ease-state-change"
                >
                  {step2.backButton}
                </button>
                <button
                  type="button"
                  onClick={handleStep2Continue}
                  className="min-h-[52px] px-gutter-md rounded-pill bg-gradient-to-r from-thread-purple to-thread-magenta text-on-gradient font-label text-label-button shadow-cta-primary hover:opacity-95 transition-opacity duration-state-change ease-state-change"
                >
                  {step2.continueButton}
                </button>
              </div>
            </div>
          )}

          {/* STEP 3 OF 3 — Finish & Confirm */}
          {step === 3 && (
            <div className="flex flex-col gap-gutter-lg">
              {!confirmOpen ? (
                <>
                  {/* Name */}
                  <div className="flex flex-col gap-gutter-xs">
                    <label htmlFor="customer-name" className="font-label text-label-button text-ink">
                      {step3.nameLabel}
                    </label>
                    <input
                      id="customer-name"
                      type="text"
                      autoComplete="name"
                      value={data.name}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? 'customer-name-error' : undefined}
                      onChange={(event) => {
                        onUpdateData({ name: event.target.value });
                        if (event.target.value.trim()) {
                          setErrors((prev) => ({ ...prev, name: undefined }));
                        }
                      }}
                      placeholder={step3.namePlaceholder}
                      className="w-full min-h-[52px] px-gutter-md rounded-md border border-dashed border-ink-subtle bg-ivory font-body text-body-md text-ink placeholder:text-ink-muted focus:border-ink focus:ring-0"
                    />
                    {errors.name && (
                      <p id="customer-name-error" role="alert" className="font-body text-[14px] leading-[21px] text-ribbon-red">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  {/* City */}
                  <div className="flex flex-col gap-gutter-xs">
                    <label htmlFor="customer-city" className="font-label text-label-button text-ink">
                      {step3.cityLabel}
                    </label>
                    <input
                      id="customer-city"
                      type="text"
                      autoComplete="address-level2"
                      value={data.city}
                      aria-invalid={Boolean(errors.city)}
                      aria-describedby={errors.city ? 'customer-city-error' : undefined}
                      onChange={(event) => {
                        onUpdateData({ city: event.target.value });
                        if (event.target.value.trim()) {
                          setErrors((prev) => ({ ...prev, city: undefined }));
                        }
                      }}
                      placeholder={step3.cityPlaceholder}
                      className="w-full min-h-[52px] px-gutter-md rounded-md border border-dashed border-ink-subtle bg-ivory font-body text-body-md text-ink placeholder:text-ink-muted focus:border-ink focus:ring-0"
                    />
                    {errors.city && (
                      <p id="customer-city-error" role="alert" className="font-body text-[14px] leading-[21px] text-ribbon-red">
                        {errors.city}
                      </p>
                    )}
                  </div>
                </>
              ) : null}

              {/* Live Order Summary Card */}
              <div className="rounded-md border border-dashed border-ink-subtle bg-ivory p-gutter-md flex flex-col gap-gutter-md">
                <div className="flex items-center gap-gutter-md">
                  <CircularPhotoPreview
                    url={data.photoPreviewUrl}
                    fileName={data.photoFileName}
                    failed={data.photoPreviewFailed}
                    slotLabel={data.photoFileName ? data.photoFileName : step3.summaryNoPhoto}
                    sizeClass="w-16 h-16"
                    compact
                    onImageError={handlePreviewError}
                  />
                  <div className="flex flex-col gap-gutter-xs min-w-0">
                    <span className="font-label text-label-eyebrow uppercase text-ink-muted">
                      {step3.summaryEyebrow}
                    </span>
                    <span className="font-headline text-headline-card text-ink text-balance">
                      {summaryTitle}
                    </span>
                  </div>
                </div>

                <dl className="border-t border-dashed border-ink-subtle pt-gutter-sm flex flex-col gap-gutter-xs">
                  <div className="flex items-baseline justify-between gap-gutter-sm">
                    <dt className="font-body text-body-md text-ink-muted">{step3.summaryRows.occasion.label}</dt>
                    <dd className="font-label text-label-button text-ink text-right">
                      {data.occasion || step3.summaryEmptyOccasion}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-gutter-sm">
                    <dt className="font-body text-body-md text-ink-muted">{step3.summaryRows.size.label}</dt>
                    <dd className="font-label text-label-button text-ink text-right">
                      {selectedOption
                        ? `${selectedOption.name}, ${selectedOption.sizeLabel}`
                        : data.size || step3.summaryEmptySize}
                    </dd>
                  </div>
                  {paymentBreakdown ? (
                    <>
                      <div className="flex items-baseline justify-between gap-gutter-sm pt-gutter-xs border-t border-dashed border-ink-subtle">
                        <dt className="font-body text-body-md text-ink-muted min-w-0">{step3.summaryRows.price.label}</dt>
                        <dd className="font-label text-label-button text-ink text-right tabular-nums shrink-0 whitespace-nowrap">
                          {paymentBreakdown.priceLabel}
                        </dd>
                      </div>
                      <div className="flex items-baseline justify-between gap-gutter-sm">
                        <dt className="font-body text-body-md text-ink-muted min-w-0">{step3.summaryRows.advance.label}</dt>
                        <dd className="font-label text-label-button text-ink text-right tabular-nums shrink-0 whitespace-nowrap">
                          {paymentBreakdown.advanceLabel}
                        </dd>
                      </div>
                      <div className="flex items-baseline justify-between gap-gutter-sm">
                        <dt className="font-body text-body-md text-ink-muted min-w-0">{step3.summaryRows.balance.label}</dt>
                        <dd className="font-label text-label-button text-ink text-right tabular-nums shrink-0 whitespace-nowrap">
                          {paymentBreakdown.balanceLabel}
                        </dd>
                      </div>
                    </>
                  ) : selectedOption ? (
                    <div className="flex items-baseline justify-between gap-gutter-sm pt-gutter-xs border-t border-dashed border-ink-subtle">
                      <dt className="font-body text-body-md text-ink-muted">{step3.summaryRows.price.label}</dt>
                      <dd className="font-label text-label-button text-ink text-right">
                        {step3.summaryRows.customPrice.label}
                      </dd>
                    </div>
                  ) : null}
                  {data.preferredDate && (
                    <div className="flex items-baseline justify-between gap-gutter-sm">
                      <dt className="font-body text-body-md text-ink-muted">{step3.summaryRows.date.label}</dt>
                      <dd className="font-label text-label-button text-ink text-right tabular-nums">
                        {formatDisplayDate(data.preferredDate)}
                      </dd>
                    </div>
                  )}
                  {data.name.trim() && (
                    <div className="flex items-baseline justify-between gap-gutter-sm">
                      <dt className="font-body text-body-md text-ink-muted">{step3.nameLabel}</dt>
                      <dd className="font-label text-label-button text-ink text-right">
                        {data.name.trim()}
                      </dd>
                    </div>
                  )}
                  {data.city.trim() && (
                    <div className="flex items-baseline justify-between gap-gutter-sm">
                      <dt className="font-body text-body-md text-ink-muted">{step3.cityLabel}</dt>
                      <dd className="font-label text-label-button text-ink text-right">
                        {data.city.trim()}
                      </dd>
                    </div>
                  )}
                  {data.giftMessage.trim() && (
                    <div className="flex flex-col gap-gutter-xs pt-gutter-xs border-t border-dashed border-ink-subtle">
                      <dt className="font-body text-body-md text-ink-muted">{step3.summaryRows.message.label}</dt>
                      <dd className="font-body text-body-md text-ink whitespace-pre-wrap break-words">
                        {data.giftMessage.trim()}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>

              {!confirmOpen ? (
                <>
                  <p className="font-body text-body-md text-ink-muted text-pretty">
                    {ORDER_FORM.priceNote}
                  </p>

                  <div className="flex flex-col gap-gutter-sm pt-gutter-xs">
                    <button
                      type="button"
                      onClick={handleShowConfirm}
                      className="w-full min-h-[52px] px-gutter-lg rounded-pill bg-gradient-to-r from-thread-purple to-thread-magenta text-on-gradient font-label text-label-button shadow-cta-primary hover:opacity-95 transition-opacity duration-state-change ease-state-change"
                    >
                      {step3.submitButton}
                    </button>
                    <button
                      type="button"
                      onClick={() => goToStep(2)}
                      className="w-full min-h-[52px] px-gutter-lg rounded-pill bg-transparent border border-ink text-ink font-label text-label-button hover:bg-surface-warm transition-colors duration-state-change ease-state-change"
                    >
                      {step3.backButton}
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
                      {step3.confirmBody}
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
                    <span>{step3.openWhatsAppButton}</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleCopy}
                    className="w-full min-h-[52px] px-gutter-lg rounded-pill bg-surface border border-ink text-ink font-label text-label-button hover:bg-surface-warm transition-colors duration-state-change ease-state-change"
                  >
                    {copied ? step3.copiedButton : step3.copyButton}
                  </button>

                  {copyFailed && (
                    <div className="flex flex-col gap-1">
                      <p role="alert" className="font-body text-[14px] text-ribbon-red">
                        {step3.copyErrorNote}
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

                  <button
                    type="button"
                    onClick={() => setConfirmOpen(false)}
                    className="font-label text-label-button text-ink underline underline-offset-4 decoration-ink-subtle min-h-[44px] self-center px-gutter-md"
                  >
                    {step3.editButton}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
