import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import * as content from '../src/content/portfolio.ts';
import en from '../src/i18n/locales/en.json';
import th from '../src/i18n/locales/th.json';

const publicFile = (url: string) => new URL(`../public${url}`, import.meta.url);

/** เก็บทุกข้อความสองภาษาในข้อมูล พร้อมตำแหน่ง เพื่อบอกได้ว่าช่องไหนขาด */
function localizedEntries(value: unknown, path: string): [string, Record<string, unknown>][] {
  if (!value || typeof value !== 'object') return [];
  const record = value as Record<string, unknown>;
  if ('en' in record || 'th' in record) return [[path, record]];
  return Object.entries(record).flatMap(([key, child]) => localizedEntries(child, `${path}.${key}`));
}

const keysOf = (value: object, prefix = ''): string[] =>
  Object.entries(value).flatMap(([key, child]) =>
    typeof child === 'object' && child !== null ? keysOf(child, `${prefix}${key}.`) : [`${prefix}${key}`],
  );

describe('portfolio content', () => {
  it('has non-empty English and Thai text everywhere', () => {
    const entries = localizedEntries({ ...content }, 'content');
    expect(entries.length).toBeGreaterThan(30);
    const missing = entries.filter(([, text]) => !text.en || !text.th).map(([path]) => path);
    expect(missing).toEqual([]);
  });

  it('has the same interface strings in both languages', () => {
    expect(keysOf(th).sort()).toEqual(keysOf(en).sort());
  });

  it('only points at files that exist in public/', () => {
    const files = [
      ...Object.values(content.profile.resume).flatMap((sheet) => [sheet.pdf, sheet.image]),
      content.competition.certificate.image,
      ...content.jobs.flatMap((job) => (job.certificate ? [job.certificate.image] : [])),
      ...content.projects.map((project) => project.image.src),
    ];
    expect(files.filter((url) => !existsSync(publicFile(url)))).toEqual([]);
  });

  it('shows all five projects with unique ids', () => {
    expect(new Set(content.projects.map((project) => project.id)).size).toBe(5);
  });

  it('hides the unverified Weather Station live link', () => {
    const station = content.projects.find((project) => project.id === 'weather-station');
    expect(station?.live).toBeUndefined();
  });
});
