import ExperienceDetails from '../blocks/ExperienceDetails.tsx';
import Section from '../components/Section.tsx';
import { useLanguage } from '../i18n/useLanguage.ts';

export default function Experience() {
  const { t } = useLanguage();

  return (
    <Section id="experience" title={t('experience.title')} className="bg-mist">
      <ExperienceDetails />
    </Section>
  );
}
