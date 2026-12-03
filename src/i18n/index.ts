import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import type { Language } from '../content/types.ts';
import { languageStorageKey, resolveLanguage } from './language.ts';
import en from './locales/en.json';
import th from './locales/th.json';

// localStorage อาจใช้ไม่ได้ (เช่น ปิดการเก็บข้อมูลของเว็บ) หน้าเว็บต้องยังทำงาน
function readStoredLanguage() {
  try {
    return localStorage.getItem(languageStorageKey);
  } catch {
    return null;
  }
}

function syncDocument(language: string) {
  document.documentElement.lang = language;
  document.title = i18n.t('meta.title');
}

i18n.on('languageChanged', syncDocument);

i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, th: { translation: th } },
  lng: resolveLanguage(readStoredLanguage(), navigator.language),
  fallbackLng: 'en',
  initAsync: false,
  interpolation: { escapeValue: false },
});

/** ใช้เมื่อคนดูเลือกภาษาเอง จึงจำค่าไว้ */
export function chooseLanguage(language: Language) {
  try {
    localStorage.setItem(languageStorageKey, language);
  } catch {
    // จำค่าไม่ได้ก็ยังเปลี่ยนภาษาได้
  }
  void i18n.changeLanguage(language);
}

export default i18n;
