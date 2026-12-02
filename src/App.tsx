import { lazy, Suspense, useState } from 'react';
import ErrorBoundary from './components/ErrorBoundary.tsx';
import Header from './components/Header.tsx';
import ModeSwitch from './components/ModeSwitch.tsx';
import type { StationId } from './content/stations.ts';
import { useLanguage } from './i18n/useLanguage.ts';
import type { Mode } from './mode/resolveMode.ts';
import { useMode } from './mode/useMode.ts';
import QuickRead from './QuickRead.tsx';

// โลก 3D โหลดแยก หัวเว็บและโหมดอ่านเร็วจึงไม่ต้องรอไลบรารี 3D
const World = lazy(() => import('./world/World.tsx'));

/** ส่วนที่กำลังอ่านในโหมดอ่านเร็ว เพื่อเปิดโลก 3D ที่จุดเดียวกัน */
function sectionInView() {
  const sections = [...document.querySelectorAll('main > section')];
  return sections.filter((section) => section.getBoundingClientRect().top < window.innerHeight / 2).pop()?.id;
}

export default function App() {
  const { t } = useLanguage();
  const { mode, canRender3D, chooseMode, disable3D } = useMode();
  const [station, setStation] = useState<StationId>('overview');

  const switchMode = (next: Mode) => {
    if (next === 'world') {
      const id = sectionInView();
      if (id) history.replaceState(null, '', `#${id}`);
    }
    chooseMode(next);
  };

  const inWorld = mode === 'world';

  return (
    <>
      <a
        href="#main"
        className="sr-only z-30 rounded-full bg-accent px-4 py-2 font-semibold text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        {t('skipToContent')}
      </a>
      <Header overlay={inWorld} activeStation={inWorld ? station : undefined} />
      {inWorld ? (
        <ErrorBoundary onError={disable3D}>
          <Suspense fallback={<p className="px-4 pt-40 text-center text-muted">{t('world.loading')}</p>}>
            <World onStationChange={setStation} onFail={disable3D} />
          </Suspense>
        </ErrorBoundary>
      ) : (
        <QuickRead />
      )}
      {canRender3D && <ModeSwitch mode={mode} onChoose={switchMode} />}
    </>
  );
}
