import CertificateImage from '../components/CertificateImage.tsx';
import { competition, jobs } from '../content/portfolio.ts';
import { useLanguage } from '../i18n/useLanguage.ts';

/** ความสูงของขั้นเมื่อมีที่พอวางเรียงกัน ไล่จากระดับต้นไปสูงสุด */
const stepHeights = ['@lg:min-h-28', '@lg:min-h-36', '@lg:min-h-44'];

export default function ExperienceDetails() {
  const { t, pick } = useLanguage();

  return (
    <div className="@container">
      <ul className="space-y-10">
        {jobs.map((job) => (
          <li key={job.company.en}>
            <h3 className="text-xl font-bold @lg:text-2xl">{pick(job.company)}</h3>
            <p className="mt-1 font-semibold">{pick(job.role)}</p>
            <p className="text-muted">{pick(job.period)}</p>
            {job.highlights.length > 0 && (
              <ul className="mt-4 max-w-[68ch] list-disc space-y-1.5 pl-5">
                {job.highlights.map((highlight) => (
                  <li key={highlight.en}>{pick(highlight)}</li>
                ))}
              </ul>
            )}
            {job.training && (
              <div className="mt-6 max-w-[68ch] rounded-2xl border border-line bg-white p-5">
                <p className="text-sm font-semibold text-muted">{t('experience.training')}</p>
                <p className="mt-1 font-semibold">{pick(job.training.title)}</p>
                <p className="text-muted">
                  {t('experience.issuedBy', { issuer: pick(job.training.issuer) })} · {pick(job.training.period)}
                </p>
                <p className="mt-3 text-sm font-semibold text-muted">{t('experience.whatIGained')}</p>
                <ul className="mt-1 list-disc space-y-1 pl-5">
                  {job.training.gains.map((gain) => (
                    <li key={gain.en}>{pick(gain)}</li>
                  ))}
                </ul>
              </div>
            )}
            {job.certificate && (
              <div className="mt-6">
                <CertificateImage certificate={job.certificate} />
              </div>
            )}
          </li>
        ))}
      </ul>

      <div className="mt-12 border-t border-line pt-10">
        <h3 className="text-xl font-bold @lg:text-2xl">{t('experience.competition')}</h3>
        <p className="mt-2 font-semibold">{pick(competition.title)}</p>
        <p className="text-muted">
          {t('experience.issuedBy', { issuer: pick(competition.issuer) })} · {pick(competition.date)}
        </p>
        <p className="mt-3 max-w-[68ch]">{pick(competition.summary)}</p>
        <ul className="mt-2 max-w-[68ch] list-disc space-y-1.5 pl-5">
          {competition.tasks.map((task) => (
            <li key={task.en}>{pick(task)}</li>
          ))}
        </ul>

        <ol className="mt-6 grid gap-2 @lg:grid-cols-3 @lg:items-end">
          {competition.rankings.map((ranking, index) => (
            <li
              key={ranking.level.en}
              className={`flex items-center justify-between gap-2 rounded-2xl border border-line bg-white px-5 py-4 @lg:flex-col @lg:items-start ${stepHeights[index]}`}
            >
              <span className="text-muted">{pick(ranking.level)}</span>
              <span className="text-2xl font-bold text-accent @2xl:text-3xl">{pick(ranking.place)}</span>
            </li>
          ))}
        </ol>

        <div className="mt-8">
          <CertificateImage certificate={competition.certificate} />
        </div>
      </div>
    </div>
  );
}
