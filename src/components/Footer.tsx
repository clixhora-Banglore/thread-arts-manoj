import { FOOTER, SITE } from '../content';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="w-full bg-ivory paper-grain pt-12 pb-28 md:pb-12 px-page-margin">
      <div className="max-w-[720px] mx-auto flex flex-col items-center text-center gap-gutter-md">
        <a
          href="#top"
          className="flex flex-col items-center leading-none"
          aria-label={`${SITE.brandScript} by ${SITE.brandSub}`}
        >
          <span className="font-script text-script-logo text-ink">{SITE.brandScript}</span>
          <span className="font-label text-label-eyebrow uppercase text-ink-muted mt-0.5">
            {SITE.brandSub}
          </span>
        </a>

        <p className="font-body text-body-md text-ink-muted">{FOOTER.tagline}</p>

        <nav aria-label="Footer links" className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1">
          {FOOTER.links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              {...(link.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              className="font-label text-label-button text-ink hover:text-thread-purple transition-colors duration-state-change ease-state-change min-h-[44px] inline-flex items-center"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="w-full max-w-[260px] border-t border-dashed border-ink-subtle pt-gutter-md flex flex-col items-center gap-2">
          <p className="font-body text-[14px] text-ink-muted">
            {FOOTER.credit} · {year}
          </p>
          {!SITE.isLive && (
            <span className="inline-flex items-center px-3 py-0.5 rounded-pill border border-dashed border-ink-subtle bg-surface-warm/70 font-label text-[12px] font-semibold text-ink-muted">
              {FOOTER.testVersionLabel}
            </span>
          )}
        </div>
      </div>
    </footer>
  );
}
