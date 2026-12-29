export function ThreadUnderline() {
  return (
    <svg
      className="absolute -bottom-1 left-0 w-full h-2 pointer-events-none"
      viewBox="0 0 110 8"
      fill="none"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        d="M2 5 C 30 2, 75 7, 108 3"
        stroke="#8B2FC9"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Single continuous purple thread placed strictly inside the outer right margin,
 * matching stitch-export/ without overlapping text, icons, or buttons.
 */
export function MarginThread() {
  return (
    <svg
      className="pointer-events-none absolute top-0 bottom-0 right-1.5 sm:right-2 md:right-3 w-3 h-full z-0"
      viewBox="0 0 12 1000"
      fill="none"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        d="M6 0 C 8 160, 4 340, 7 520 C 9 700, 4 860, 6 1000"
        stroke="#8B2FC9"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.65"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
