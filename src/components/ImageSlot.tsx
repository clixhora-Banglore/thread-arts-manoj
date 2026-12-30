import { useState } from 'react';

const AVAILABLE_FILES = new Set<string>(
  typeof __AVAILABLE_IMAGES__ !== 'undefined' ? __AVAILABLE_IMAGES__ : [],
);

export function hasLocalImage(file: string): boolean {
  return AVAILABLE_FILES.has(file);
}

interface ImageSlotProps {
  file: string;
  alt: string;
  slotLabel: string;
  className?: string;
  imgClassName?: string;
  labelClassName?: string;
  eager?: boolean;
  compact?: boolean;
  dark?: boolean;
}

/**
 * Loads /images/<file> automatically when present in public/images/
 * without triggering console 404s when assets are still pending.
 * Otherwise renders a clean labelled slot preserving the exact aspect ratio.
 */
export function ImageSlot({
  file,
  alt,
  slotLabel,
  className = '',
  imgClassName = 'w-full h-full object-cover',
  labelClassName = '',
  eager = false,
  compact = false,
  dark = false,
}: ImageSlotProps) {
  const [failed, setFailed] = useState(false);
  const hasFile = AVAILABLE_FILES.has(file) && !failed;

  if (hasFile) {
    return (
      <img
        src={`/images/${file}`}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding={eager ? 'sync' : 'async'}
        onError={() => setFailed(true)}
        className={`${imgClassName} ${className}`}
      />
    );
  }

  return (
    <div
      role="img"
      aria-label={alt}
      className={`flex flex-col items-center justify-center text-center border border-dashed border-ink-subtle ${
        dark ? 'bg-[#1D1B1A] text-on-ink' : 'bg-surface-warm text-ink-muted'
      } ${compact ? 'p-2 gap-1' : 'p-4 gap-1.5'} ${className}`}
    >
      <span
        aria-hidden="true"
        className={`font-label uppercase tracking-wide font-semibold leading-tight text-pretty ${
          compact ? 'text-[10px]' : 'text-[12px]'
        } ${labelClassName}`}
      >
        {slotLabel}
      </span>
      {!compact && (
        <span aria-hidden="true" className="font-body text-[11px] leading-tight break-all">
          public/images/{file}
        </span>
      )}
    </div>
  );
}
