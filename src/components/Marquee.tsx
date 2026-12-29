import { MARQUEE } from '../content';

export function Marquee() {
  const repeatedPhrases = [...MARQUEE.phrases, ...MARQUEE.phrases, ...MARQUEE.phrases];

  return (
    <section aria-label={MARQUEE.ariaLabel} className="w-full py-gutter-sm md:py-gutter-md overflow-hidden">
      <div className="-mx-6 -rotate-2 bg-gradient-to-r from-thread-purple to-thread-magenta text-on-gradient py-gutter-md shadow-marquee overflow-hidden">
        <div className="flex items-center justify-center w-max mx-auto">
          {repeatedPhrases.map((phrase, index) => (
            <span
              key={`${phrase}-${index}`}
              aria-hidden={index >= MARQUEE.phrases.length}
              className="font-label text-label-button tracking-wider uppercase whitespace-nowrap px-gutter-sm"
            >
              {phrase} <span className="px-gutter-sm" aria-hidden="true">✦</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
