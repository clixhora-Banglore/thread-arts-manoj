import { useEffect, useRef, useState } from 'react';
import { MARQUEE } from '../content';

export function Marquee() {
  const sectionRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Two identical halves so translateX(-50%) creates a seamless infinite loop
  const trackHalf = [...MARQUEE.phrases, ...MARQUEE.phrases];

  return (
    <section
      ref={sectionRef}
      aria-label={MARQUEE.ariaLabel}
      className="w-full py-gutter-sm md:py-gutter-md overflow-hidden"
    >
      <div
        className={`marquee-band -mx-6 -rotate-2 bg-gradient-to-r from-thread-purple to-thread-magenta text-on-gradient py-gutter-md shadow-marquee overflow-hidden ${
          inView ? '' : 'marquee-paused'
        }`}
      >
        <div className="marquee-track">
          {[0, 1].map((copyIndex) => (
            <div
              key={copyIndex}
              aria-hidden={copyIndex === 1}
              className="flex items-center shrink-0"
            >
              {trackHalf.map((phrase, idx) => (
                <span
                  key={`${copyIndex}-${phrase}-${idx}`}
                  className="font-label text-label-button tracking-wider uppercase whitespace-nowrap px-gutter-sm"
                >
                  {phrase}{' '}
                  <span className="px-gutter-sm" aria-hidden="true">
                    ✦
                  </span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
