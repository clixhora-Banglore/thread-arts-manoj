import { FAQ } from '../content';
import { ChevronDownIcon } from './Icons';
import { ThreadUnderline } from './ThreadMotif';

export function FAQSection() {
  return (
    <section
      id={FAQ.id}
      className="w-full max-w-[820px] mx-auto px-page-margin flex flex-col gap-gutter-md md:gap-gutter-lg"
    >
      <h2
        data-reveal
        className="font-headline text-headline-hero md:text-[44px] md:leading-[48px] text-ink text-balance"
      >
        {FAQ.headlineStart}{' '}
        <span className="relative inline-block">
          <em className="italic font-normal">{FAQ.headlineAccent}</em>
          <ThreadUnderline drawOnScroll />
        </span>
      </h2>

      <div className="border-t border-dashed border-ink-subtle">
        {FAQ.items.map((item) => (
          <details
            key={item.id}
            open={item.defaultOpen}
            className="border-b border-dashed border-ink-subtle"
          >
            <summary className="list-none cursor-pointer min-h-[56px] py-4 flex items-center justify-between gap-gutter-md font-headline text-[20px] leading-[26px] md:text-headline-card text-ink select-none">
              <span className="text-pretty">{item.question}</span>
              <ChevronDownIcon className="faq-chevron w-5 h-5 text-ink-muted shrink-0 transition-transform duration-state-change ease-state-change" />
            </summary>
            <div className="pb-5 pr-8 font-body text-body-md text-ink-muted text-pretty">
              {item.answer}
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
