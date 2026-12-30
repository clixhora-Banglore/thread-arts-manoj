import { ORDER_FORM, SITE, SIZES, type SizeOption } from '../content';

export interface OrderData {
  occasion: string;
  size: string;
  preferredDate: string;
  giftMessage: string;
  name: string;
  city: string;
  photoFileName: string;
  photoPreviewUrl: string | null;
  photoPreviewFailed: boolean;
  photoIsLarge: boolean;
}

export const INITIAL_ORDER_DATA: OrderData = {
  occasion: '',
  size: '',
  preferredDate: '',
  giftMessage: '',
  name: '',
  city: '',
  photoFileName: '',
  photoPreviewUrl: null,
  photoPreviewFailed: false,
  photoIsLarge: false,
};

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
  'image/heic-sequence',
  'image/heif-sequence',
]);

const ALLOWED_EXTENSIONS = /\.(jpe?g|png|webp|heic|heif)$/i;

export const LARGE_PHOTO_BYTES = 10 * 1024 * 1024;

export function isAcceptedPhotoFile(file: File): boolean {
  const type = file.type.toLowerCase();
  if (ALLOWED_MIME_TYPES.has(type)) return true;
  if (type === '' || type === 'application/octet-stream') {
    return ALLOWED_EXTENSIONS.test(file.name);
  }
  return false;
}

/** Local YYYY-MM-DD shifted forward by `daysAhead` (avoids UTC offset shifting dates in IST). */
export function getMinDateIso(daysAhead: number = ORDER_FORM.minimumDaysNeeded): string {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + daysAhead);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isTooEarlyDate(dateStr: string): boolean {
  if (!dateStr) return false;
  return dateStr < getMinDateIso();
}

export function getTooEarlyDateMessage(): string {
  return ORDER_FORM.step2.pastDateError;
}

export function formatInr(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function getPortraitOption(name: string): SizeOption | undefined {
  return SIZES.options.find((opt) => opt.name === name);
}

export function getPortraitPaymentBreakdown(name: string): {
  priceLabel: string;
  advanceLabel: string;
  balanceLabel: string;
} | null {
  const option = getPortraitOption(name);
  if (!option || option.priceValue === null) return null;
  const advance = SIZES.advanceAmount;
  const balance = Math.max(0, option.priceValue - advance);
  return {
    priceLabel: formatInr(option.priceValue),
    advanceLabel: formatInr(advance),
    balanceLabel: formatInr(balance),
  };
}

export function formatPortraitForMessage(name: string): string {
  const trimmed = name.trim();
  const option = getPortraitOption(trimmed);
  if (!option) return trimmed;
  if (option.priceValue !== null) {
    return `${option.name}, ${option.sizeLabel}, ${formatInr(option.priceValue)}`;
  }
  return `${option.name}, ${option.sizeLabel}, Price on WhatsApp`;
}

interface GraphemeSegmenter {
  segment(input: string): Iterable<{ segment: string }>;
}

const intlWithSegmenter = Intl as typeof Intl & {
  Segmenter?: new (locales?: string | string[], options?: { granularity: 'grapheme' }) => GraphemeSegmenter;
};

let cachedSegmenter: GraphemeSegmenter | null | undefined;

function getSegmenter(): GraphemeSegmenter | null {
  if (cachedSegmenter !== undefined) return cachedSegmenter;
  if (typeof Intl !== 'undefined' && intlWithSegmenter.Segmenter) {
    cachedSegmenter = new intlWithSegmenter.Segmenter(undefined, { granularity: 'grapheme' });
  } else {
    cachedSegmenter = null;
  }
  return cachedSegmenter;
}

function splitGraphemes(text: string): string[] {
  if (!text) return [];
  const segmenter = getSegmenter();
  if (segmenter) {
    return Array.from(segmenter.segment(text), (part) => part.segment);
  }
  return Array.from(text);
}

export function countGraphemes(text: string): number {
  return splitGraphemes(text).length;
}

/** Clamps text by grapheme clusters so multi-byte / ZWJ emojis are never split in half. */
export function clampGraphemes(text: string, max: number): string {
  const graphemes = splitGraphemes(text);
  return graphemes.length <= max ? text : graphemes.slice(0, max).join('');
}

export function formatDisplayDate(dateStr: string): string {
  if (!dateStr) return '';
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return dateStr;
  const [year, month, day] = parts;
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function buildWhatsAppMessage(data: OrderData): string {
  const t = ORDER_FORM.whatsappTemplate;
  const detailLines: string[] = [];

  if (data.occasion.trim()) detailLines.push(`${t.occasionPrefix} ${data.occasion.trim()}`);
  if (data.size.trim()) {
    detailLines.push(`${t.sizePrefix} ${formatPortraitForMessage(data.size)}`);
  }
  if (data.preferredDate.trim()) {
    detailLines.push(`${t.datePrefix} ${formatDisplayDate(data.preferredDate.trim())}`);
  }
  if (data.giftMessage.trim()) {
    detailLines.push(`${t.messagePrefix}\n${data.giftMessage.trim()}`);
  }

  const fromLines: string[] = [];
  if (data.name.trim()) fromLines.push(`${t.namePrefix} ${data.name.trim()}`);
  if (data.city.trim()) fromLines.push(`${t.cityPrefix} ${data.city.trim()}`);

  const sections: string[] = [t.greeting];
  if (detailLines.length > 0) {
    sections.push(`${t.detailsHeading}\n${detailLines.join('\n')}`);
  }
  if (fromLines.length > 0) {
    sections.push(`${t.fromHeading}\n${fromLines.join('\n')}`);
  }
  const option = getPortraitOption(data.size.trim());
  const closing = option && option.priceValue === null ? t.closingCustom : t.closing;
  sections.push(closing);

  return sections.join('\n\n');
}

export function buildWhatsAppUrl(data: OrderData): string {
  const message = buildWhatsAppMessage(data);
  return `${SITE.whatsappUrl}?text=${encodeURIComponent(message)}`;
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to legacy textarea copy
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
