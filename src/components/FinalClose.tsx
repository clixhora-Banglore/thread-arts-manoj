import { FINAL_CLOSE, SITE } from '../content';
import { PrimaryLinkButton } from './Buttons';
import { GlowingHeartSvg, PurpleBowSvg } from './Icons';

export function FinalClose() {
  return (
    <section className="w-full bg-ink text-on-ink py-16 md:py-24 px-page-margin">
      <div className="max-w-[600px] mx-auto flex flex-col items-center text-center gap-gutter-lg">
        {/* Glowing purple outline heart inside dashed purple circle + bow */}
        <div className="flex flex-col items-center">
          <GlowingHeartSvg className="w-28 h-28 md:w-32 md:h-32" />
          <PurpleBowSvg className="-mt-3" />
        </div>

        <h2 className="font-headline text-headline-section md:text-[44px] md:leading-[50px] text-on-ink text-balance">
          {FINAL_CLOSE.headlineStart}{' '}
          <em className="italic font-normal">{FINAL_CLOSE.headlineAccent}</em>
        </h2>

        <p className="font-body text-body-lg text-on-ink/80">{FINAL_CLOSE.body}</p>

        <div className="flex flex-col sm:flex-row gap-gutter-sm sm:gap-gutter-md w-full sm:w-auto pt-gutter-xs">
          <PrimaryLinkButton href={SITE.whatsappUrl} external className="w-full sm:w-auto sm:px-8">
            {FINAL_CLOSE.primaryCta}
          </PrimaryLinkButton>
          <a
            href={SITE.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center min-h-[52px] px-gutter-lg rounded-pill border border-on-ink/60 text-on-ink font-label text-label-button hover:bg-on-ink/10 transition-colors duration-state-change ease-state-change whitespace-nowrap"
          >
            {FINAL_CLOSE.secondaryCta}
          </a>
        </div>
      </div>
    </section>
  );
}
