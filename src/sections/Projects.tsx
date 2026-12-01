import { ExternalLink } from 'lucide-react';
import Section from '../components/Section.tsx';
import TagList from '../components/TagList.tsx';
import { projects } from '../content/portfolio.ts';
import { useLanguage } from '../i18n/useLanguage.ts';

export default function Projects() {
  const { t, pick } = useLanguage();

  return (
    <Section id="projects" title={t('projects.title')}>
      <ul className="space-y-16">
        {projects.map((project) => (
          <li key={project.id}>
            <article className="grid gap-5 md:grid-cols-2 md:gap-8">
              <div className="self-start overflow-hidden rounded-2xl border border-line bg-mist">
                <img
                  src={project.image.src}
                  alt=""
                  width={project.image.width}
                  height={project.image.height}
                  loading="lazy"
                  className="aspect-[2/1] w-full object-cover object-top"
                />
              </div>

              <div>
                <h3 className="text-2xl font-bold">{project.title}</h3>
                {project.inProgress && (
                  <p className="mt-2 inline-block rounded-md bg-sky px-2.5 py-0.5 text-sm font-semibold text-accent-deep">
                    {t('projects.inProgress')}
                  </p>
                )}
                <p className="mt-2 mb-4 text-muted">{pick(project.description)}</p>
                <TagList items={project.technologies} />
                <div className="mt-3 flex flex-wrap gap-x-6">
                  {project.live && (
                    <a href={project.live} target="_blank" rel="noopener noreferrer" className="text-link">
                      {t('actions.viewSite')}
                      <span className="sr-only">: {project.title}</span>
                      <ExternalLink aria-hidden="true" size={16} />
                    </a>
                  )}
                  <a href={project.github} target="_blank" rel="noopener noreferrer" className="text-link">
                    {t('actions.sourceCode')}
                    <span className="sr-only">: {project.title}</span>
                  </a>
                </div>
              </div>
            </article>
          </li>
        ))}
      </ul>
    </Section>
  );
}
