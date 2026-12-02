import { useEffect } from 'react';
import About from './sections/About.tsx';
import Contact from './sections/Contact.tsx';
import Experience from './sections/Experience.tsx';
import Overview from './sections/Overview.tsx';
import Projects from './sections/Projects.tsx';
import Resume from './sections/Resume.tsx';

/** โหมดอ่านเร็ว: เนื้อหาทั้งหมดเป็นหน้า 2D */
export default function QuickRead() {
  // ลิงก์ที่มี #ส่วน: เบราว์เซอร์หาไม่เจอก่อน React แสดงเนื้อหา จึงเลื่อนไปเองอีกครั้ง
  useEffect(() => {
    const target = document.getElementById(window.location.hash.slice(1));
    if (target) target.scrollIntoView({ behavior: 'instant' });
    else window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  return (
    <main id="main">
      <Overview />
      <About />
      <Experience />
      <Projects />
      <Resume />
      <Contact />
    </main>
  );
}
