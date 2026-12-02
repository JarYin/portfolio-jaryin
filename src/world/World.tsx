import { lazy, Suspense, useEffect, useState } from 'react';
import AboutDetails from '../blocks/AboutDetails.tsx';
import ExperienceDetails from '../blocks/ExperienceDetails.tsx';
import { projects } from '../content/portfolio.ts';
import { stationIds, type StationId } from '../content/stations.ts';
import { useLanguage } from '../i18n/useLanguage.ts';
import { stageLayout } from './layout.ts';
import ContactPanel from './panels/ContactPanel.tsx';
import OverviewPanel from './panels/OverviewPanel.tsx';
import ProjectsPanel from './panels/ProjectsPanel.tsx';
import { visibleProjects, wrapIndex, type ProjectFilter } from './projectView.ts';
import StationPanel from './StationPanel.tsx';
import { goToStation, useStationScroll } from './useStationScroll.ts';
import { useViewport } from './useViewport.ts';

// three.js ก้อนใหญ่ โหลดหลังแผงเนื้อหา: อ่านและโหลดเรซูเม่ได้โดยไม่ต้องรอ
const Scene = lazy(() => import('./scene/Scene.tsx'));

interface Props {
  onStationChange: (station: StationId) => void;
  onFail: () => void;
}

export default function World({ onStationChange, onFail }: Props) {
  const { t, language } = useLanguage();
  const viewport = useViewport();
  const { track, progress, active } = useStationScroll();
  const [collapsed, setCollapsed] = useState(false);
  // มากกว่า 0 = คนดูขอดูเรซูเม่ แผงต้องเลื่อนไปให้เห็นใบ (เพิ่มค่าทุกครั้งที่กดซ้ำ)
  const [resumeRequest, setResumeRequest] = useState(() => (window.location.hash === '#resume' ? 1 : 0));
  const [browse, setBrowse] = useState<{ filter: ProjectFilter; index: number }>({ filter: 'all', index: 0 });

  const layout = stageLayout(viewport.width, viewport.height, collapsed);
  const list = visibleProjects(projects, browse.filter);

  useEffect(() => onStationChange(active), [active, onStationChange]);

  // กดลิงก์ไปจุดไหน (รวมปุ่มเรซูเม่บนหัวเว็บ) แปลว่าอยากอ่าน: กางแผงที่ย่อไว้
  useEffect(() => {
    const expand = (event: MouseEvent) => {
      const link = (event.target as Element).closest('a[href^="#"]');
      if (!link) return;
      setCollapsed(false);
      setResumeRequest((count) => (link.getAttribute('href') === '#resume' ? count + 1 : 0));
    };
    document.addEventListener('click', expand);
    return () => document.removeEventListener('click', expand);
  }, []);

  const showFilter = (filter: ProjectFilter) => setBrowse({ filter, index: 0 });
  const step = (by: number) =>
    setBrowse((current) => ({
      ...current,
      index: wrapIndex(current.index + by, visibleProjects(projects, current.filter).length),
    }));

  /** กดวัตถุบนโต๊ะ */
  const select = (object: StationId | 'cloud') => {
    setCollapsed(false);
    setResumeRequest(0);
    if (object === 'cloud') {
      showFilter('weather');
      goToStation('projects');
    } else if (object === 'projects') {
      // อยู่หน้าคอมแล้ว กดจอซ้ำเพื่อดูงานถัดไป
      if (active === 'projects') step(1);
      else {
        showFilter('all');
        goToStation('projects');
      }
    } else {
      goToStation(object);
    }
  };

  const panel = {
    overview: <OverviewPanel />,
    about: <AboutDetails />,
    experience: <ExperienceDetails />,
    projects: <ProjectsPanel list={list} index={browse.index} filter={browse.filter} onStep={step} onFilter={showFilter} />,
    contact: <ContactPanel resumeRequest={resumeRequest} />,
  }[active];

  return (
    <>
      {/* ฉากอยู่นิ่งเต็มจอ: พื้นหลัง ตัวหนังสือใหญ่ แล้วจึงวัตถุ 3D */}
      <div aria-hidden="true" className="fixed inset-0 z-0 overflow-hidden bg-linear-to-b from-white via-sky to-white">
        <div
          lang="en"
          className="absolute flex items-start justify-center text-center leading-[0.86] font-extrabold tracking-tighter text-accent/[0.08] select-none"
          style={{
            left: layout.free.x,
            top: layout.free.y + layout.free.height * 0.08,
            width: layout.free.width,
            fontSize: layout.free.width * 0.17,
          }}
        >
          FULLSTACK
          <br />
          DEVELOPER
        </div>
      </div>

      <div role="img" aria-label={t('world.scene')} className="fixed inset-0 z-0">
        <Suspense
          fallback={
            <p
              className="absolute text-center text-muted"
              style={{ left: layout.free.x, width: layout.free.width, top: layout.free.y + layout.free.height / 2 }}
            >
              {t('world.loading')}
            </p>
          }
        >
          <Scene
            progress={progress}
            free={layout.free}
            screenImage={list[browse.index].image}
            language={language}
            onSelect={select}
            onFail={onFail}
          />
        </Suspense>
      </div>

      {/* รางเลื่อน: หนึ่งช่องต่อหนึ่งจุด ลิงก์ #ชื่อจุด พามาที่ช่องนี้ */}
      <div ref={track} aria-hidden="true">
        {stationIds.map((id) => (
          <div key={id} id={id} className="station">
            {id === 'contact' && <span id="resume" />}
          </div>
        ))}
      </div>

      <StationPanel station={active} layout={layout} collapsed={collapsed} onToggle={() => setCollapsed((value) => !value)}>
        {panel}
      </StationPanel>
    </>
  );
}
