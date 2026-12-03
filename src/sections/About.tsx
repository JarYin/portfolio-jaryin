import AboutDetails from '../blocks/AboutDetails.tsx';
import Section from '../components/Section.tsx';
import { useLanguage } from '../i18n/useLanguage.ts';

export default function About() {
  const { t } = useLanguage();

  return (
    <Section id="about" title={t('about.title')}>
      <AboutDetails />
    </Section>
  );
}
