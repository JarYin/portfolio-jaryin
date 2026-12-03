import { FileText, Mail } from 'lucide-react';
import TagList from '../components/TagList.tsx';
import { composeEmailUrl, profile } from '../content/portfolio.ts';
import { useLanguage } from '../i18n/useLanguage.ts';

export default function Overview() {
  const { t, pick } = useLanguage();

  return (
    <section id="overview" className="relative isolate overflow-hidden bg-linear-to-b from-sky to-white">
      <div
        aria-hidden="true"
        lang="en"
        className="pointer-events-none absolute inset-x-0 bottom-2 -z-10 select-none text-center text-[15.5vw] leading-[0.86] font-extrabold tracking-tighter text-accent/[0.07] 2xl:text-[15rem]"
      >
        FULLSTACK
        <br />
        DEVELOPER
      </div>

      <div className="mx-auto max-w-6xl px-4 pt-16 pb-24 sm:px-6 sm:pt-24 sm:pb-32">
        <h1>
          <span className="block text-xl font-medium text-muted sm:text-2xl">{pick(profile.greeting)}</span>
          <span className="mt-2 block max-w-4xl text-4xl font-bold text-balance sm:text-6xl lg:text-7xl">
            {pick(profile.name)}
          </span>
        </h1>
        <p className="mt-4 text-xl font-semibold text-accent sm:text-2xl">{pick(profile.role)}</p>
        <p className="mt-1 text-lg font-medium">{pick(profile.headline)}</p>
        <div className="mt-3">
          <TagList items={profile.focusStack} />
        </div>
        <p className="mt-2 text-muted">{pick(profile.location)}</p>
        <p className="mt-6 max-w-[62ch] text-lg text-muted">{pick(profile.intro)}</p>

        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          <a href="#resume" className="button button-primary">
            <FileText aria-hidden="true" size={18} />
            {t('actions.viewResume')}
          </a>
          <a href={composeEmailUrl} target="_blank" rel="noopener noreferrer" className="text-link">
            <Mail aria-hidden="true" size={18} />
            {t('actions.email')}
          </a>
          <a href={profile.github} target="_blank" rel="noopener noreferrer" className="text-link">
            {t('actions.github')}
          </a>
        </div>
      </div>
    </section>
  );
}
