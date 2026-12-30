import { useEffect, useState } from 'react';
import { NAV, SECTIONS, SITE } from '../content';
import { PrimaryLinkButton } from './Buttons';
import { CloseIcon, MenuIcon } from './Icons';

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const visibleLinks = NAV.links.filter((link) => {
    if (link.href === '#reviews' && !SECTIONS.showReviews) return false;
    return true;
  });

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  return (
    <>
      <header className="relative z-30 w-full max-w-[1200px] mx-auto px-page-margin pt-gutter-lg pb-gutter-md flex items-center justify-between gap-gutter-md">
        <a
          href="#top"
          className="flex flex-col items-start leading-none shrink-0"
        >
          <span className="font-script text-script-logo text-ink">{SITE.brandScript}</span>
          <span className="font-label text-label-eyebrow uppercase text-ink-muted pl-gutter-xs">
            {SITE.brandSub}
          </span>
        </a>

        {/* Desktop navigation */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6 lg:gap-8">
          {visibleLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="font-label text-[15px] font-semibold text-ink-muted hover:text-ink transition-colors duration-state-change ease-state-change whitespace-nowrap min-h-[44px] inline-flex items-center"
            >
              {link.label}
            </a>
          ))}
          <PrimaryLinkButton href={NAV.cta.href} size="compact" className="whitespace-nowrap">
            {NAV.cta.label}
          </PrimaryLinkButton>
        </nav>

        {/* Mobile menu trigger */}
        <button
          type="button"
          aria-label={NAV.openMenuAria}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          onClick={() => setMenuOpen(true)}
          className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-full border border-dashed border-ink-subtle bg-surface text-ink transition-colors duration-state-change ease-state-change hover:bg-surface-warm shrink-0"
        >
          <MenuIcon className="w-5 h-5" />
        </button>
      </header>

      {/* Mobile full-screen menu overlay */}
      {menuOpen && (
        <div
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Site menu"
          className="md:hidden fixed inset-0 z-50 bg-ivory paper-grain flex flex-col px-page-margin pt-gutter-lg pb-gutter-xl"
        >
          <div className="flex items-center justify-between pb-gutter-lg border-b border-dashed border-ink-subtle">
            <a
              href="#top"
              onClick={() => setMenuOpen(false)}
              className="flex flex-col items-start leading-none"
            >
              <span className="font-script text-script-logo text-ink">{SITE.brandScript}</span>
              <span className="font-label text-label-eyebrow uppercase text-ink-muted pl-gutter-xs">
                {SITE.brandSub}
              </span>
            </a>
            <button
              type="button"
              aria-label={NAV.closeMenuAria}
              onClick={() => setMenuOpen(false)}
              className="inline-flex items-center justify-center w-11 h-11 rounded-full border border-dashed border-ink-subtle bg-surface text-ink"
            >
              <CloseIcon className="w-5 h-5" />
            </button>
          </div>

          <nav aria-label="Mobile menu links" className="flex-1 flex flex-col justify-center gap-2 py-gutter-lg">
            {visibleLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="font-headline text-[30px] leading-[40px] text-ink py-2.5 border-b border-dashed border-ink-subtle/70 flex items-center justify-between min-h-[48px]"
              >
                <span>{link.label}</span>
                <span className="font-body text-body-md text-ink-muted" aria-hidden="true">→</span>
              </a>
            ))}
          </nav>

          <div className="flex flex-col gap-gutter-sm">
            <a
              href={NAV.cta.href}
              onClick={() => setMenuOpen(false)}
              className="inline-flex items-center justify-center min-h-[52px] px-gutter-lg rounded-pill bg-gradient-to-r from-thread-purple to-thread-magenta text-on-gradient font-label text-label-button shadow-cta-primary"
            >
              {NAV.cta.label}
            </a>
            <p className="text-center font-body text-[14px] text-ink-muted">{SITE.handle}</p>
          </div>
        </div>
      )}
    </>
  );
}
