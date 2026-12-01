import CertificateImage from '../components/CertificateImage.tsx';
import Section from '../components/Section.tsx';
import { competition, jobs } from '../content/portfolio.ts';
import { useLanguage } from '../i18n/useLanguage.ts';

/** ความสูงของขั้นบนจอใหญ่ ไล่จากระดับต้นไปสูงสุด */
const stepHeights = ['sm:min-h-28', 'sm:min-h-36', 'sm:min-h-44'];

export default function Experience() {
  const { t, pick } = useLanguage();

  return (
    <Section id="experience" title={t('experience.title')} className="bg-mist">
      <ul className="space-y-12">
        {jobs.map((job) => (
          <li key={job.company.en}>
            <h3 className="text-2xl font-bold">{pick(job.company)}</h3>
            <p className="mt-1 font-semibold">{pick(job.role)}</p>
            <p className="text-muted">{pick(job.period)}</p>
            {job.highlights.length > 0 && (
              <ul className="mt-4 max-w-[68ch] list-disc space-y-1.5 pl-5">
                {job.highlights.map((highlight) => (
                  <li key={highlight.en}>{pick(highlight)}</li>
                ))}
              </ul>
            )}
            {job.certificate && (
              <div className="mt-6">
                <CertificateImage certificate={job.certificate} />
              </div>
            )}
          </li>
        ))}
      </ul>

      <div className="mt-16 border-t border-line pt-12">
        <h3 className="text-2xl font-bold">{t('experience.competition')}</h3>
        <p className="mt-2 font-semibold">{pick(competition.title)}</p>
        <p className="mt-1 max-w-[68ch] text-muted">{pick(competition.summary)}</p>

        <ol className="mt-8 grid gap-2 sm:grid-cols-3 sm:items-end">
          {competition.rankings.map((ranking, index) => (
            <li
              key={ranking.level.en}
              className={`flex items-center justify-between gap-2 rounded-2xl bg-white px-5 py-4 sm:flex-col sm:items-start sm:justify-between ${stepHeights[index]}`}
            >
              <span className="text-muted">{pick(ranking.level)}</span>
              <span className="text-2xl font-bold text-accent sm:text-3xl">{pick(ranking.place)}</span>
            </li>
          ))}
        </ol>

        <div className="mt-8">
          <CertificateImage certificate={competition.certificate} />
        </div>
      </div>
    </Section>
  );
}
