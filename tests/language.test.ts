import { describe, expect, it } from 'vitest';
import { resolveLanguage } from '../src/i18n/language.ts';

describe('resolveLanguage', () => {
  it('shows Thai to a Thai browser', () => {
    expect(resolveLanguage(null, 'th-TH')).toBe('th');
    expect(resolveLanguage(null, 'th')).toBe('th');
  });

  it('shows English to any other browser language', () => {
    expect(resolveLanguage(null, 'en-US')).toBe('en');
    expect(resolveLanguage(null, 'ja-JP')).toBe('en');
    expect(resolveLanguage(null, undefined)).toBe('en');
  });

  it('prefers the language the visitor chose before', () => {
    expect(resolveLanguage('en', 'th-TH')).toBe('en');
    expect(resolveLanguage('th', 'en-US')).toBe('th');
  });

  it('ignores a stored value that is not a supported language', () => {
    expect(resolveLanguage('fr', 'th-TH')).toBe('th');
  });
});
