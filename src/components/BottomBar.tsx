import { useEffect, useState } from 'react';
import { BOTTOM_BAR, ORDER_FORM, SITE } from '../content';
import { InstagramIcon, WhatsAppIcon } from './Icons';

/**
 * Single shared fixed bottom bar for mobile (Stitch fix).
 * - 13px labels, 16px inline SVG icons, no wrapping
 * - Fixed to the bottom edge with zero gap below
 * - Automatically hidden while #order is visible on screen
 */
export function BottomBar() {
  const [orderVisible, setOrderVisible] = useState(false);

  useEffect(() => {
    const orderEl = document.getElementById(ORDER_FORM.id);
    if (!orderEl || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setOrderVisible(entry.isIntersecting);
      },
      { threshold: 0.05 },
    );

    observer.observe(orderEl);
    return () => observer.disconnect();
  }, []);

  if (orderVisible) return null;

  return (
    <nav
      aria-label={BOTTOM_BAR.ariaLabel}
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-ivory border-t border-dashed border-ink-subtle px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] grid grid-cols-3 gap-2"
    >
      <a
        href={SITE.whatsappOrderUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="min-h-[44px] px-2 inline-flex items-center justify-center gap-1.5 rounded-pill border border-ink bg-ivory text-ink font-label text-[13px] leading-none font-semibold whitespace-nowrap"
      >
        <WhatsAppIcon className="w-4 h-4 shrink-0" />
        <span>{BOTTOM_BAR.whatsapp}</span>
      </a>

      <a
        href={SITE.instagramUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="min-h-[44px] px-2 inline-flex items-center justify-center gap-1.5 rounded-pill border border-dashed border-ink-subtle bg-surface text-ink font-label text-[13px] leading-none font-semibold whitespace-nowrap"
      >
        <InstagramIcon className="w-4 h-4 shrink-0" />
        <span>{BOTTOM_BAR.instagram}</span>
      </a>

      <a
        href={`#${ORDER_FORM.id}`}
        className="min-h-[44px] px-2 inline-flex items-center justify-center rounded-pill bg-gradient-to-r from-thread-purple to-thread-magenta text-on-gradient font-label text-[13px] leading-none font-semibold whitespace-nowrap shadow-cta-bar"
      >
        <span>{BOTTOM_BAR.order}</span>
      </a>
    </nav>
  );
}
