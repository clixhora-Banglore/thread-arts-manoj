import { useEffect, useState } from 'react';
import { BOTTOM_BAR, ORDER_FORM, SITE } from '../content';
import { InstagramIcon, WhatsAppIcon } from './Icons';

/**
 * Single shared fixed bottom bar for mobile (Stitch fix).
 * - 13px labels, 16px inline SVG icons, no wrapping
 * - Fixed to the bottom edge with zero gap below (never shifts page layout)
 * - Hidden while the hero "Order on WhatsApp" button is on screen or has not been scrolled past
 * - Slides in once the hero button scrolls out of view above the viewport, hides again on return to top or at #order
 * - Unreachable by keyboard and assistive tech while hidden
 */
export function BottomBar() {
  const [heroCtaPassed, setHeroCtaPassed] = useState(false);
  const [orderVisible, setOrderVisible] = useState(false);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;

    const heroCtaEl = document.getElementById('hero-order-cta');
    const orderEl = document.getElementById(ORDER_FORM.id);

    const heroObserver = heroCtaEl
      ? new IntersectionObserver(
          ([entry]) => {
            // Only show once the hero button has scrolled ABOVE the viewport
            const scrolledPast = !entry.isIntersecting && entry.boundingClientRect.bottom <= 0;
            setHeroCtaPassed(scrolledPast);
          },
          { threshold: 0 },
        )
      : null;

    const orderObserver = orderEl
      ? new IntersectionObserver(
          ([entry]) => {
            setOrderVisible(entry.isIntersecting);
          },
          { threshold: 0.05 },
        )
      : null;

    if (heroCtaEl && heroObserver) heroObserver.observe(heroCtaEl);
    if (orderEl && orderObserver) orderObserver.observe(orderEl);

    return () => {
      heroObserver?.disconnect();
      orderObserver?.disconnect();
    };
  }, []);

  const isVisible = heroCtaPassed && !orderVisible;
  const linkTabIndex = isVisible ? 0 : -1;

  return (
    <nav
      aria-label={BOTTOM_BAR.ariaLabel}
      aria-hidden={!isVisible}
      data-visible={isVisible ? 'true' : 'false'}
      style={{
        transition: isVisible
          ? 'transform 260ms cubic-bezier(0.2, 0, 0, 1), opacity 200ms ease-out, visibility 0ms linear'
          : 'transform 220ms ease-in, opacity 180ms ease-in, visibility 0ms linear 220ms',
      }}
      className={`md:hidden fixed bottom-0 inset-x-0 z-40 bg-ivory border-t border-dashed border-ink-subtle px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] grid grid-cols-3 gap-2 motion-reduce:!transition-none ${
        isVisible
          ? 'translate-y-0 opacity-100 visible pointer-events-auto'
          : 'translate-y-full opacity-0 invisible pointer-events-none'
      }`}
    >
      <a
        href={SITE.whatsappOrderUrl}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={linkTabIndex}
        className="min-h-[44px] px-2 inline-flex items-center justify-center gap-1.5 rounded-pill border border-ink bg-ivory text-ink font-label text-[13px] leading-none font-semibold whitespace-nowrap"
      >
        <WhatsAppIcon className="w-4 h-4 shrink-0" />
        <span>{BOTTOM_BAR.whatsapp}</span>
      </a>

      <a
        href={SITE.instagramUrl}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={linkTabIndex}
        className="min-h-[44px] px-2 inline-flex items-center justify-center gap-1.5 rounded-pill border border-dashed border-ink-subtle bg-surface text-ink font-label text-[13px] leading-none font-semibold whitespace-nowrap"
      >
        <InstagramIcon className="w-4 h-4 shrink-0" />
        <span>{BOTTOM_BAR.instagram}</span>
      </a>

      <a
        href={`#${ORDER_FORM.id}`}
        tabIndex={linkTabIndex}
        className="min-h-[44px] px-2 inline-flex items-center justify-center rounded-pill bg-gradient-to-r from-thread-purple to-thread-magenta text-on-gradient font-label text-[13px] leading-none font-semibold whitespace-nowrap shadow-cta-bar"
      >
        <span>{BOTTOM_BAR.order}</span>
      </a>
    </nav>
  );
}
