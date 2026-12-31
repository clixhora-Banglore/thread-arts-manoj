import type { ReactNode } from 'react';

interface LinkButtonProps {
  id?: string;
  href: string;
  children: ReactNode;
  external?: boolean;
  size?: 'default' | 'compact';
  className?: string;
}

export function PrimaryLinkButton({
  id,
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
      id={id}
      href={href}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className={`btn-press inline-flex items-center justify-center gap-gutter-sm rounded-pill bg-gradient-to-r from-thread-purple to-thread-magenta text-on-gradient font-label shadow-cta-primary hover:opacity-95 ${sizeClass} ${className}`}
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
      className={`btn-press inline-flex items-center justify-center gap-gutter-sm min-h-[52px] px-gutter-lg rounded-pill bg-transparent border border-ink text-ink font-label text-label-button hover:bg-surface-warm ${className}`}
    >
      {children}
    </a>
  );
}
