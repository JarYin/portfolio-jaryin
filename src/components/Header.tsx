import { FileText, Mail } from 'lucide-react';
import { profile } from '../content/portfolio.ts';
import { stationIds, type StationId } from '../content/stations.ts';
import { chooseLanguage } from '../i18n/index.ts';
import { languages } from '../i18n/language.ts';
import { useLanguage } from '../i18n/useLanguage.ts';

// ภาพรวมเข้าได้จากชื่อ ส่วนติดต่อเข้าได้จากปุ่มที่แสดงตลอด จึงไม่ใส่ในเมนูซ้ำ
const navIds = stationIds.filter((id) => id !== 'overview' && id !== 'contact');

const languageNames = { th: 'ไทย', en: 'EN' } as const;

function SectionNav({ className, activeStation }: { className: string; activeStation?: StationId }) {
  const { t } = useLanguage();
  return (
    <nav aria-label={t('nav.label')} className={className}>
      <ul className="flex gap-1">
        {navIds.map((id) => (
          <li key={id}>
            <a
              href={`#${id}`}
              aria-current={id === activeStation ? 'location' : undefined}
              className="flex min-h-10 items-center whitespace-nowrap rounded-full px-3 text-sm font-medium text-muted hover:bg-mist hover:text-ink aria-[current]:bg-sky aria-[current]:text-accent-deep"
            >
              {t(`nav.${id}`)}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

interface HeaderProps {
  /** โลก 3D: หัวเว็บลอยทับฉาก ไม่กินพื้นที่ในหน้า */
  overlay?: boolean;
  activeStation?: StationId;
}

export default function Header({ overlay = false, activeStation }: HeaderProps) {
  const { t, language, pick } = useLanguage();

  return (
    <header
      className={`${overlay ? 'fixed inset-x-0' : 'sticky'} top-0 z-20 border-b border-line/70 bg-white/80 backdrop-blur-xl`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4 sm:px-6">
        <a href="#overview" className="mr-auto flex min-h-11 items-center font-bold">
          {pick(profile.shortName)}
        </a>

        <SectionNav className="hidden sm:block md:mr-2" activeStation={activeStation} />

        <div role="group" aria-label={t('language.label')} className="flex rounded-full bg-mist p-0.5">
          {languages.map((option) => (
            <button
              key={option}
              type="button"
              lang={option}
              aria-pressed={language === option}
              onClick={() => chooseLanguage(option)}
              className="min-h-9 min-w-10 cursor-pointer rounded-full px-2 text-xs font-semibold text-muted aria-pressed:bg-white aria-pressed:text-ink aria-pressed:shadow-sm"
            >
              {languageNames[option]}
            </button>
          ))}
        </div>

        <a href="#contact" className="button button-quiet min-w-11 px-0 md:px-4">
          <Mail aria-hidden="true" size={18} />
          <span className="sr-only md:not-sr-only">{t('nav.contact')}</span>
        </a>

        <a href="#resume" className="button button-primary px-3.5 sm:px-5">
          <FileText aria-hidden="true" size={18} />
          {t('actions.resume')}
        </a>
      </div>

      <SectionNav className="overflow-x-auto px-1 pb-2 sm:hidden" activeStation={activeStation} />
    </header>
  );
}
