import ProjectDetails from '../blocks/ProjectDetails.tsx';
import Section from '../components/Section.tsx';
import { projects } from '../content/portfolio.ts';
import { useLanguage } from '../i18n/useLanguage.ts';

export default function Projects() {
  const { t } = useLanguage();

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
              <ProjectDetails project={project} />
            </article>
          </li>
        ))}
      </ul>
    </Section>
  );
}
