import { useTranslation } from 'react-i18next';
import type { Language, Localized } from '../content/types.ts';

export function useLanguage() {
  const { t, i18n } = useTranslation();
  const language: Language = i18n.language === 'th' ? 'th' : 'en';
  /** เลือกข้อความจากข้อมูลสองภาษาตามภาษาปัจจุบัน */
  const pick = (text: Localized) => text[language];
  return { t, language, pick };
}
