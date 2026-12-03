import { ExternalLink } from 'lucide-react';
import TagList from '../components/TagList.tsx';
import { education, posts, profile, skillGroups } from '../content/portfolio.ts';
import { useLanguage } from '../i18n/useLanguage.ts';

export default function AboutDetails() {
  const { t, pick } = useLanguage();

  return (
    <div className="@container">
      <div className="max-w-[68ch] space-y-4 @lg:text-lg">
        {profile.about.map((paragraph) => (
          <p key={paragraph.en}>{pick(paragraph)}</p>
        ))}
      </div>

      <h3 className="mt-10 mb-2 text-xl font-bold">{t('about.skills')}</h3>
      <dl className="divide-y divide-line">
        {skillGroups.map((group) => (
          <div key={group.name.en} className="grid gap-3 py-4 @lg:grid-cols-[13rem_minmax(0,1fr)]">
            <dt className="font-semibold text-muted">{pick(group.name)}</dt>
            <dd>
              <TagList items={group.items} />
            </dd>
          </div>
        ))}
      </dl>

      <h3 className="mt-10 mb-2 text-xl font-bold">{t('about.education')}</h3>
      <ul className="divide-y divide-line">
        {education.map((entry) => (
          <li key={entry.degree.en} className="grid gap-1 py-4 @lg:grid-cols-[13rem_minmax(0,1fr)] @lg:gap-3">
            <p className="text-muted">{pick(entry.period)}</p>
            <div>
              <p className="font-semibold">{pick(entry.degree)}</p>
              <p>{pick(entry.school)}</p>
              {entry.grade && (
                <p className="mt-1">
                  <span className="text-muted">{t('about.grade')}</span>{' '}
                  <span className="font-semibold text-accent">{entry.grade}</span>
                </p>
              )}
              {entry.note && <p className="mt-1 max-w-[68ch] text-muted">{pick(entry.note)}</p>}
              {entry.activities && (
                <>
                  <p className="mt-3 text-sm font-semibold text-muted">{t('about.activities')}</p>
                  <ul className="mt-1 max-w-[68ch] list-disc space-y-1 pl-5">
                    {entry.activities.map((activity) => (
                      <li key={activity.en}>{pick(activity)}</li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </li>
        ))}
      </ul>

      <h3 className="mt-10 text-xl font-bold">{t('about.posts')}</h3>
      <p className="mt-1 mb-4 text-muted">{t('about.postsIntro')}</p>
      <ul className="grid gap-3 @2xl:grid-cols-2">
        {posts.map((post) => (
          <li key={post.url} className="flex flex-col rounded-2xl border border-line bg-white p-5">
            <p className="font-semibold">{pick(post.title)}</p>
            <p className="mt-2 grow text-muted">{pick(post.summary)}</p>
            <a href={post.url} target="_blank" rel="noopener noreferrer" className="text-link mt-4 self-start">
              {t('about.readPost')}
              <span className="text-sm font-normal text-muted">({post.language.toUpperCase()})</span>
              <ExternalLink aria-hidden="true" size={16} />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
