import Section from '../components/Section.tsx';
import TagList from '../components/TagList.tsx';
import { education, profile, skillGroups } from '../content/portfolio.ts';
import { useLanguage } from '../i18n/useLanguage.ts';

export default function About() {
  const { t, pick } = useLanguage();

  return (
    <Section id="about" title={t('about.title')}>
      <p className="max-w-[68ch] text-lg">{pick(profile.about)}</p>

      <h3 className="mt-14 mb-2 text-xl font-bold">{t('about.skills')}</h3>
      <dl className="divide-y divide-line">
        {skillGroups.map((group) => (
          <div key={group.name.en} className="grid gap-3 py-4 sm:grid-cols-[13rem_minmax(0,1fr)]">
            <dt className="font-semibold text-muted">{pick(group.name)}</dt>
            <dd>
              <TagList items={group.items} />
            </dd>
          </div>
        ))}
      </dl>

      <h3 className="mt-14 mb-2 text-xl font-bold">{t('about.education')}</h3>
      <ul className="divide-y divide-line">
        {education.map((entry) => (
          <li key={entry.degree.en} className="grid gap-1 py-4 sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-3">
            <p className="text-muted">{pick(entry.period)}</p>
            <div>
              <p className="font-semibold">{pick(entry.degree)}</p>
              <p>{pick(entry.school)}</p>
              {entry.note && <p className="text-muted">{pick(entry.note)}</p>}
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}
