import { useEffect } from 'react';
import Header from './components/Header.tsx';
import { useLanguage } from './i18n/useLanguage.ts';
import About from './sections/About.tsx';
import Contact from './sections/Contact.tsx';
import Experience from './sections/Experience.tsx';
import Overview from './sections/Overview.tsx';
import Projects from './sections/Projects.tsx';
import Resume from './sections/Resume.tsx';

/** เฟส 1 มีเฉพาะโหมดอ่านเร็ว โลก 3D จะเพิ่มในเฟส 2 */
export default function App() {
  const { t } = useLanguage();

  // ลิงก์ที่มี #ส่วน: เบราว์เซอร์หาไม่เจอก่อน React แสดงเนื้อหา จึงเลื่อนไปเองอีกครั้ง
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView();
  }, []);

  return (
    <>
      <a
        href="#main"
        className="sr-only z-30 rounded-full bg-accent px-4 py-2 font-semibold text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        {t('skipToContent')}
      </a>
      <Header />
      <main id="main">
        <Overview />
        <About />
        <Experience />
        <Projects />
        <Resume />
        <Contact />
      </main>
    </>
  );
}
