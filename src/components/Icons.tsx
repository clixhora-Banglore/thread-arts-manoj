import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

export function MenuIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true" {...props}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true" {...props}>
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

export function WhatsAppIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
      <path d="M9.5 9.5c.3 1.4 1.6 3.1 3.3 4.2.5.3 1.1.3 1.5-.1l.6-.6" />
    </svg>
  );
}

export function InstagramIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function PlayIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M8 5.5v13l10.5-6.5L8 5.5z" />
    </svg>
  );
}

export function VerifiedIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M12 2.8l2.4 1.8 3-.2 1.1 2.8 2.5 1.7-.9 2.9.9 2.9-2.5 1.7-1.1 2.8-3-.2L12 21.2l-2.4-1.8-3 .2-1.1-2.8L3 15.1l.9-2.9L3 9.3l2.5-1.7 1.1-2.8 3 .2L12 2.8z" />
      <path d="M8.8 12.2l2.1 2.1 4.5-4.6" />
    </svg>
  );
}

export function GripDotsIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <circle cx="9" cy="6" r="1.6" />
      <circle cx="15" cy="6" r="1.6" />
      <circle cx="9" cy="12" r="1.6" />
      <circle cx="15" cy="12" r="1.6" />
      <circle cx="9" cy="18" r="1.6" />
      <circle cx="15" cy="18" r="1.6" />
    </svg>
  );
}

export function UploadPhotoIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M12 16V4m0 0l-4 4m4-4l4 4" />
      <path d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
    </svg>
  );
}

export function ChevronDownIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

export function CalendarIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
      <path d="M8 3v4M16 3v4M3.5 10h17" />
    </svg>
  );
}

export function SmallBowSvg({ className = '' }: { className?: string }) {
  return (
    <svg width="16" height="12" viewBox="0 0 16 12" fill="none" aria-hidden="true" className={className}>
      <path d="M8 6 C 5 2, 1 2, 2 6 C 3 9, 6 7, 8 6 Z" fill="#D7263D" />
      <path d="M8 6 C 11 2, 15 2, 14 6 C 13 9, 10 7, 8 6 Z" fill="#D7263D" />
      <circle cx="8" cy="6" r="1.6" fill="#C9A227" />
    </svg>
  );
}

export function PurpleBowSvg({ className = '' }: { className?: string }) {
  return (
    <svg width="56" height="32" viewBox="0 0 56 32" fill="none" aria-hidden="true" className={className}>
      <path
        d="M28 14 C 19 2, 4 3, 7 15 C 9 23, 21 19, 28 14 Z"
        stroke="#8B2FC9"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M28 14 C 37 2, 52 3, 49 15 C 47 23, 35 19, 28 14 Z"
        stroke="#D63384"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M26 16 L18 29" stroke="#8B2FC9" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M30 16 L38 29" stroke="#D63384" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="28" cy="14" r="3" fill="#8B2FC9" stroke="#FAF6F0" strokeWidth="1" />
    </svg>
  );
}

export function GlowingHeartSvg({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" fill="none" aria-hidden="true" className={className}>
      <circle
        cx="60"
        cy="60"
        r="52"
        stroke="#8B2FC9"
        strokeWidth="1.4"
        strokeDasharray="5 5"
        opacity="0.85"
      />
      <path
        d="M60 87 C 56 83, 30 66, 30 47 C 30 36, 39 29, 48 29 C 54 29, 58 33, 60 37 C 62 33, 66 29, 72 29 C 81 29, 90 36, 90 47 C 90 66, 64 83, 60 87 Z"
        stroke="url(#heart-thread-grad)"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="heart-glow"
      />
      <defs>
        <linearGradient id="heart-thread-grad" x1="30" y1="29" x2="90" y2="87" gradientUnits="userSpaceOnUse">
          <stop stopColor="#B86BFF" />
          <stop offset="0.55" stopColor="#8B2FC9" />
          <stop offset="1" stopColor="#D63384" />
        </linearGradient>
      </defs>
    </svg>
  );
}
