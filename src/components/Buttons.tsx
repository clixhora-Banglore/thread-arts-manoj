import type { ReactNode } from 'react';

interface LinkButtonProps {
  href: string;
  children: ReactNode;
  external?: boolean;
  size?: 'default' | 'compact';
  className?: string;
}

export function PrimaryLinkButton({
  href,
  children,
  external = false,
  size = 'default',
  className = '',
}: LinkButtonProps) {
  const sizeClass =
    size === 'compact'
      ? 'min-h-[44px] px-5 text-[15px]'
      : 'min-h-[52px] px-gutter-lg text-label-button';

  return (
    <a
      href={href}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className={`inline-flex items-center justify-center gap-gutter-sm rounded-pill bg-gradient-to-r from-thread-purple to-thread-magenta text-on-gradient font-label shadow-cta-primary transition-opacity duration-state-change ease-state-change hover:opacity-95 ${sizeClass} ${className}`}
    >
      {children}
    </a>
  );
}

export function SecondaryLinkButton({
  href,
  children,
  external = false,
  className = '',
}: LinkButtonProps) {
  return (
    <a
      href={href}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className={`inline-flex items-center justify-center gap-gutter-sm min-h-[52px] px-gutter-lg rounded-pill bg-transparent border border-ink text-ink font-label text-label-button transition-colors duration-state-change ease-state-change hover:bg-surface-warm ${className}`}
    >
      {children}
    </a>
  );
}
