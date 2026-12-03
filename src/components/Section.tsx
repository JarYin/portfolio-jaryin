import type { ReactNode } from 'react';
import type { StationId } from '../content/stations.ts';

interface SectionProps {
  /** เรซูเม่เป็นส่วนย่อยของจุดติดต่อ แต่ต้องลิงก์ตรงมาได้ */
  id: StationId | 'resume';
  title: string;
  children: ReactNode;
  className?: string;
}

/** จอใหญ่: หัวข้ออยู่คอลัมน์ซ้ายและค้างไว้ระหว่างอ่าน เนื้อหาอยู่ขวา */
export default function Section({ id, title, children, className = '' }: SectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`py-16 sm:py-24 ${className}`}>
      <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:px-6 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-12">
        <h2 id={`${id}-title`} className="text-3xl font-bold sm:text-4xl lg:sticky lg:top-24 lg:self-start">
          {title}
        </h2>
        <div className="min-w-0">{children}</div>
      </div>
    </section>
  );
}
