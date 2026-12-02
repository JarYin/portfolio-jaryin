import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useRef } from 'react';
import ProjectDetails from '../../blocks/ProjectDetails.tsx';
import type { Project } from '../../content/types.ts';
import { useLanguage } from '../../i18n/useLanguage.ts';
import { swipeStep, type ProjectFilter } from '../projectView.ts';

interface Props {
  list: Project[];
  index: number;
  filter: ProjectFilter;
  onStep: (step: number) => void;
  onFilter: (filter: ProjectFilter) => void;
}

const filters: ProjectFilter[] = ['all', 'weather'];

export default function ProjectsPanel({ list, index, filter, onStep, onFilter }: Props) {
  const { t } = useLanguage();
  const touch = useRef<{ x: number; y: number } | null>(null);

  return (
    <div
      onTouchStart={(event) => {
        touch.current = { x: event.touches[0].clientX, y: event.touches[0].clientY };
      }}
      onTouchEnd={(event) => {
        if (!touch.current) return;
        const end = event.changedTouches[0];
        const step = swipeStep(end.clientX - touch.current.x, end.clientY - touch.current.y);
        touch.current = null;
        if (step) onStep(step);
      }}
      className="touch-pan-y"
    >
      <div role="group" aria-label={t('projects.filter')} className="mb-4 flex w-fit rounded-full bg-mist p-0.5">
        {filters.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={filter === option}
            onClick={() => onFilter(option)}
            className="min-h-10 cursor-pointer rounded-full px-4 text-sm font-semibold text-muted aria-pressed:bg-white aria-pressed:text-ink aria-pressed:shadow-sm"
          >
            {t(`projects.${option}`)}
          </button>
        ))}
      </div>

      <div className="mb-3 flex items-center gap-2">
        <button
          type="button"
          onClick={() => onStep(-1)}
          aria-label={t('projects.previous')}
          className="button button-quiet min-w-11 cursor-pointer px-0"
        >
          <ChevronLeft aria-hidden="true" size={20} />
        </button>
        <p aria-live="polite" className="min-w-14 text-center text-sm font-semibold">
          {index + 1} / {list.length}
          <span className="sr-only">: {list[index].title}</span>
        </p>
        <button
          type="button"
          onClick={() => onStep(1)}
          aria-label={t('projects.next')}
          className="button button-quiet min-w-11 cursor-pointer px-0"
        >
          <ChevronRight aria-hidden="true" size={20} />
        </button>
      </div>

      <ProjectDetails project={list[index]} />
    </div>
  );
}
