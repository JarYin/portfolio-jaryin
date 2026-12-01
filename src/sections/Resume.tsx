import { Download, ExternalLink } from 'lucide-react';
import Section from '../components/Section.tsx';
import ZoomableImage from '../components/ZoomableImage.tsx';
import { profile } from '../content/portfolio.ts';
import { useLanguage } from '../i18n/useLanguage.ts';

/** แสดงใบเรซูเม่ให้อ่านได้บนหน้าเว็บ เป็นภาพเพราะ PDF ที่ฝังในหน้าแสดงได้ไม่ดีบนมือถือ */
export default function Resume() {
  const { t, language } = useLanguage();
  const sheet = profile.resume[language];

  return (
    <Section id="resume" title={t('resume.title')} className="bg-mist">
      <div className="max-w-3xl">
        <div className="mb-5 flex flex-wrap items-center gap-x-6 gap-y-2">
          <a href={sheet.pdf} download className="button button-primary">
            <Download aria-hidden="true" size={18} />
            {t('actions.downloadPdf')}
          </a>
          <a href={sheet.pdf} target="_blank" rel="noopener noreferrer" className="text-link">
            {t('actions.openPdf')}
            <ExternalLink aria-hidden="true" size={16} />
          </a>
        </div>

        <ZoomableImage
          // สร้างใหม่เมื่อเปลี่ยนภาษา กันภาพภาษาเดิมค้างระหว่างโหลด
          key={sheet.image}
          src={sheet.image}
          title={t('resume.sheetTitle')}
          width={sheet.width}
          height={sheet.height}
          isDocument
          className="rounded-lg shadow-xl shadow-ink/5"
        />
        <p className="mt-3 text-sm text-muted">{t('resume.hint')}</p>
      </div>
    </Section>
  );
}
