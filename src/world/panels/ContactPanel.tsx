import { useEffect, useRef } from 'react';
import ResumeSheetView from '../../blocks/ResumeSheetView.tsx';
import CopyEmailButton from '../../components/CopyEmailButton.tsx';
import { composeEmailUrl, profile } from '../../content/portfolio.ts';
import { useLanguage } from '../../i18n/useLanguage.ts';

export default function ContactPanel({ resumeRequest }: { resumeRequest: number }) {
  const { t } = useLanguage();
  const resume = useRef<HTMLHeadingElement>(null);

  // เลื่อนเฉพาะเนื้อในแผง ไม่ใช้ scrollIntoView เพราะจะไปขยับรางเลื่อนของโลก 3D
  useEffect(() => {
    if (!resumeRequest) return;
    const heading = resume.current!;
    const body = heading.closest('[data-panel-body]')!;
    body.scrollTop += heading.getBoundingClientRect().top - body.getBoundingClientRect().top - 8;
  }, [resumeRequest]);

  return (
    <>
      <p>{t('contact.invite')}</p>
      <a
        href={composeEmailUrl} target="_blank" rel="noopener noreferrer"
        className="mt-1 inline-block text-xl font-bold break-all text-accent underline-offset-4 hover:underline"
      >
        {profile.email}
      </a>
      <p className="flex flex-wrap items-center gap-x-5">
        <CopyEmailButton className="text-link" />
        <a href={profile.github} target="_blank" rel="noopener noreferrer" className="text-link">
          {t('actions.github')}
        </a>
      </p>

      <h3 ref={resume} className="mt-4 mb-3 text-xl font-bold">
        {t('resume.title')}
      </h3>
      <ResumeSheetView />
    </>
  );
}
