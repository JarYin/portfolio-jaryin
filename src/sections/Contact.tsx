import CopyEmailButton from '../components/CopyEmailButton.tsx';
import Section from '../components/Section.tsx';
import { composeEmailUrl, profile } from '../content/portfolio.ts';
import { useLanguage } from '../i18n/useLanguage.ts';

export default function Contact() {
  const { t } = useLanguage();

  return (
    <Section id="contact" title={t('contact.title')} className="bg-sky">
      <p className="text-lg">{t('contact.invite')}</p>
      <a
        href={composeEmailUrl} target="_blank" rel="noopener noreferrer"
        className="mt-3 inline-block text-2xl font-bold break-all text-accent underline-offset-4 hover:underline sm:text-4xl"
      >
        {profile.email}
      </a>

      <div className="mt-8 flex flex-wrap gap-3">
        <CopyEmailButton className="button bg-white text-ink hover:text-accent" />
        <a href={profile.github} target="_blank" rel="noopener noreferrer" className="button bg-white text-ink hover:text-accent">
          {t('actions.github')}
        </a>
      </div>
    </Section>
  );
}
