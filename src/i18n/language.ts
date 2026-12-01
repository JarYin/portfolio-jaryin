import type { Language } from '../content/types.ts';

export const languages: readonly Language[] = ['th', 'en'];

export const languageStorageKey = 'portfolio-language';

const isLanguage = (value: unknown): value is Language => languages.includes(value as Language);

/** ค่าที่คนดูเคยเลือกมาก่อน ถัดมาคือภาษาเบราว์เซอร์: ภาษาไทยเห็นไทย ภาษาอื่นเห็นอังกฤษ */
export function resolveLanguage(stored: string | null, browserLanguage: string | undefined): Language {
  if (isLanguage(stored)) return stored;
  return browserLanguage?.toLowerCase().startsWith('th') ? 'th' : 'en';
}
