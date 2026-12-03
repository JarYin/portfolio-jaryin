import { ExternalLink } from 'lucide-react';
import TagList from '../components/TagList.tsx';
import type { Project } from '../content/types.ts';
import { useLanguage } from '../i18n/useLanguage.ts';

export default function ProjectDetails({ project }: { project: Project }) {
  const { t, pick } = useLanguage();

  return (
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
  );
}
