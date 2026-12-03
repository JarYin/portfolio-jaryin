import ResumeSheetView from '../blocks/ResumeSheetView.tsx';
import Section from '../components/Section.tsx';
import { useLanguage } from '../i18n/useLanguage.ts';

export default function Resume() {
  const { t } = useLanguage();

  return (
    <Section id="resume" title={t('resume.title')} className="bg-mist">
      <ResumeSheetView />
    </Section>
  );
}
