import { FileText, Mail } from 'lucide-react';
import TagList from '../../components/TagList.tsx';
import { composeEmailUrl, profile } from '../../content/portfolio.ts';
import { useLanguage } from '../../i18n/useLanguage.ts';

export default function OverviewPanel() {
  const { t, pick } = useLanguage();

  return (
    <>
      <h1>
        <span className="block text-lg font-medium text-muted">{pick(profile.greeting)}</span>
        <span className="mt-1 block text-3xl font-bold text-balance sm:text-4xl">{pick(profile.name)}</span>
      </h1>
      <p className="mt-3 text-lg font-semibold text-accent">{pick(profile.role)}</p>
      <p className="font-medium">{pick(profile.headline)}</p>
      <div className="mt-2">
        <TagList items={profile.focusStack} />
      </div>
      <p className="text-muted">{pick(profile.location)}</p>

      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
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
      <p className="mt-4 text-muted">{pick(profile.intro)}</p>
      <p className="mt-4 text-sm text-muted">{t('world.hint')}</p>
    </>
  );
}
