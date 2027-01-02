import { ORDER_FORM, SITE, SIZES, type SizeOption } from '../content';

export interface OrderData {
  occasion: string;
  size: string;
  giftMessage: string;
  name: string;
  city: string;
}

export const INITIAL_ORDER_DATA: OrderData = {
  occasion: '',
  size: '',
  giftMessage: '',
  name: '',
  city: '',
};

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

export function buildWhatsAppMessage(data: OrderData): string {
  const t = ORDER_FORM.whatsappTemplate;
  const detailLines: string[] = [];

  if (data.occasion.trim()) detailLines.push(`${t.occasionPrefix} ${data.occasion.trim()}`);
  if (data.size.trim()) {
    detailLines.push(`${t.sizePrefix} ${formatPortraitForMessage(data.size)}`);
  }
  if (data.giftMessage.trim()) {
    detailLines.push(`${t.messagePrefix}\n${data.giftMessage.trim()}`);
  }

  const fromLines: string[] = [];
  if (data.name.trim()) fromLines.push(`${t.namePrefix} ${data.name.trim()}`);
  if (data.city.trim()) fromLines.push(`${t.cityPrefix} ${data.city.trim()}`);

  if (detailLines.length === 0 && fromLines.length === 0) {
    return t.emptyMessage;
  }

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
