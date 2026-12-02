import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLayoutEffect, useRef, useState } from 'react';
import { stationIds, type StationId } from '../content/stations.ts';

gsap.registerPlugin(ScrollTrigger);

const last = stationIds.length - 1;

/**
 * ผูกการเลื่อนหน้ากับเส้นทางกล้อง
 * progress.value ไล่ตามการเลื่อนอย่างนุ่มนวล (ให้กล้องอ่านทุกเฟรม) ส่วน active เปลี่ยนตามการเลื่อนจริง
 */
export function useStationScroll() {
  const track = useRef<HTMLDivElement>(null);
  const progress = useRef({ value: 0 });
  const [active, setActive] = useState<StationId>('overview');

  useLayoutEffect(() => {
    const element = track.current!;
    const root = document.documentElement;
    root.classList.add('world');

    const target = document.getElementById(window.location.hash.slice(1));
    if (target) target.scrollIntoView({ behavior: 'instant' });
    else window.scrollTo({ top: 0, behavior: 'instant' });

    let ready = false;
    const sync = (trigger: ScrollTrigger) => {
      const id = stationIds[Math.round(trigger.progress * last)];
      setActive(id);
      // ลิงก์ในแถบที่อยู่ตรงกับจุดที่ดูอยู่ ส่งต่อหรือสลับโหมดได้
      if (ready) history.replaceState(null, '', `#${id}`);
    };

    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const context = gsap.context(() => {
      const tween = gsap.fromTo(
        progress.current,
        { value: 0 },
        {
          value: last,
          ease: 'none',
          scrollTrigger: {
            trigger: element,
            start: 'top top',
            end: () => `+=${last * (element.firstElementChild as HTMLElement).offsetHeight}`,
            scrub: reducedMotion ? true : 0.8,
            invalidateOnRefresh: true,
            onUpdate: sync,
            onRefresh: sync,
          },
        },
      );
      ScrollTrigger.refresh();
      sync(tween.scrollTrigger!);
    });
    ready = true;

    return () => {
      context.revert();
      root.classList.remove('world');
    };
  }, []);

  return { track, progress, active };
}

export function goToStation(id: StationId) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'instant' });
}
