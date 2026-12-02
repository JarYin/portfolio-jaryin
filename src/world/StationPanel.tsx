import { ChevronDown, ChevronUp } from 'lucide-react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import type { ReactNode } from 'react';
import { stationIds, type StationId } from '../content/stations.ts';
import { useLanguage } from '../i18n/useLanguage.ts';
import { panelGap, type StageLayout } from './layout.ts';

interface Props {
  station: StationId;
  layout: StageLayout;
  collapsed: boolean;
  onToggle: () => void;
  children: ReactNode;
}

export default function StationPanel({ station, layout, collapsed, onToggle, children }: Props) {
  const { t } = useLanguage();
  const index = stationIds.indexOf(station);
  const previous = stationIds[index - 1];
  const next = stationIds[index + 1];
  const side = layout.placement === 'side';
  const title = {
    overview: null,
    about: t('about.title'),
    experience: t('experience.title'),
    projects: t('projects.title'),
    contact: t('contact.title'),
  }[station];
  const enterFrom = side ? { x: 24, y: 0 } : { x: 0, y: 24 };

  return (
    <div
      id="main"
      tabIndex={-1}
      className={`pointer-events-none fixed z-10 flex flex-col ${side ? 'justify-center' : 'inset-x-0 bottom-0 justify-end'}`}
      style={
        side
          ? { top: layout.headerHeight + panelGap, right: panelGap, bottom: panelGap, width: layout.panelWidth }
          : { height: layout.panelHeight }
      }
    >
      <div
        className={`pointer-events-auto flex min-h-0 flex-col overflow-hidden border border-white bg-white/85 shadow-2xl shadow-accent/10 ring-1 ring-line/60 backdrop-blur-2xl ${
          side ? 'max-h-full rounded-3xl' : 'h-full rounded-t-3xl'
        }`}
      >
        {!side && (
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={!collapsed}
            className="flex min-h-9 shrink-0 cursor-pointer items-center justify-center gap-1 text-xs font-semibold text-muted"
          >
            {collapsed ? <ChevronUp aria-hidden="true" size={16} /> : <ChevronDown aria-hidden="true" size={16} />}
            {t(collapsed ? 'world.expand' : 'world.collapse')}
          </button>
        )}

        {!(collapsed && !side) && (
          <>
            <MotionConfig reducedMotion="user">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={station}
                  initial={{ opacity: 0, ...enterFrom }}
                  animate={{ opacity: 1, x: 0, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.22 }}
                  tabIndex={0}
                  data-panel-body
                  className={`min-h-0 overflow-y-auto px-5 pb-4 sm:px-6 ${side ? 'pt-5 [@media(max-height:480px)]:pt-3' : 'flex-1'}`}
                >
                  {title && (
                    <h2 className="mb-4 text-2xl font-bold sm:text-3xl [@media(max-height:480px)]:mb-2 [@media(max-height:480px)]:text-xl">
                      {title}
                    </h2>
                  )}
                  {children}
                </motion.div>
              </AnimatePresence>
            </MotionConfig>

            <div className="flex shrink-0 items-center gap-3 border-t border-line/70 px-4 py-2 [@media(max-height:480px)]:py-1">
              {previous && (
                <a href={`#${previous}`} aria-label={t('world.previous')} className="button button-quiet min-w-11 px-0">
                  <ChevronUp aria-hidden="true" size={20} />
                </a>
              )}
              <span className="text-sm text-muted">
                {index + 1} / {stationIds.length}
              </span>
              {next && (
                <a href={`#${next}`} className="button button-quiet ml-auto">
                  {t('world.next', { name: t(`nav.${next}`) })}
                  <ChevronDown aria-hidden="true" size={18} />
                </a>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
