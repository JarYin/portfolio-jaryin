/**
 * แหล่งข้อมูลกลางของ portfolio ทั้งโหมดอ่านเร็วและโลก 3D อ่านจากไฟล์นี้
 * ข้อมูลรวมจากเว็บเดิมและเรซูเม่ แก้เนื้อหาที่นี่ที่เดียว
 */
import type {
  Competition,
  Education,
  Job,
  Language,
  Localized,
  Project,
  ResumeSheet,
  SkillGroup,
} from './types.ts';

const same = (text: string): Localized => ({ en: text, th: text });

export const profile = {
  name: { en: 'Panachon Kumnuengpanadon', th: 'ปานาชล คำนึงพนาดอน' },
  shortName: { en: 'Panachon', th: 'ปานาชล' },
  greeting: { en: 'Hi, I’m', th: 'สวัสดีครับ ผม' },
  role: { en: 'Fullstack Developer', th: 'นักพัฒนาเว็บแบบ Fullstack' },
  location: { en: 'Chiang Mai, Thailand', th: 'เชียงใหม่ ประเทศไทย' },
  intro: {
    en: 'I’m a software development student with hands-on experience building web applications and working on real-world projects as an outsource developer. I focus on building maintainable and scalable systems, system design, and writing technical documentation.',
    th: 'ผมเป็นนักศึกษาการพัฒนาซอฟต์แวร์ที่มีประสบการณ์จริงในการสร้างเว็บแอปพลิเคชันและทำงานเป็น outsource developer มุ่งเน้นการสร้างระบบที่ maintainable และ scalable รวมถึงการออกแบบระบบและเขียนเอกสารทางเทคนิค',
  },
  about: {
    en: 'I have experience working with modern web technologies, collaborating within development teams, implementing features, and solving practical issues in production environments. Recently, I’ve been focusing on system design, system analysis, and writing technical documentation (TARB, PRD, SPEC). I enjoy breaking complex problems into small parts, identifying strengths and weaknesses, and creating structured solutions that are easy to maintain and expand.',
    th: 'ผมมีประสบการณ์กับเทคโนโลยีเว็บสมัยใหม่ ทั้งการทำงานร่วมกับทีม การพัฒนาฟีเจอร์ และการแก้ปัญหาในสภาพแวดล้อม production ปัจจุบันมุ่งเน้นด้านการออกแบบระบบ การวิเคราะห์ระบบ และการเขียนเอกสารทางเทคนิค (TARB, PRD, SPEC) ผมชอบแบ่งปัญหาซับซ้อนออกเป็นส่วนย่อย วิเคราะห์จุดแข็งจุดอ่อน และสร้างโซลูชันที่เป็นระบบ ดูแลรักษาและต่อยอดได้ง่าย',
  },
  email: 'panachon.0131@gmail.com',
  github: 'https://github.com/JarYin',
  resume: {
    en: { pdf: '/MyResumeEN.pdf', image: '/images/resume/resume-en.webp', width: 1414, height: 2000 },
    th: { pdf: '/MyResumeTH.pdf', image: '/images/resume/resume-th.webp', width: 1414, height: 2000 },
  } satisfies Record<Language, ResumeSheet>,
};

export const skillGroups: SkillGroup[] = [
  {
    name: { en: 'Languages', th: 'ภาษาโปรแกรมมิ่ง' },
    items: ['TypeScript', 'JavaScript', 'Python', 'C#', 'SQL', 'PHP', 'HTML', 'CSS'],
  },
  {
    name: { en: 'Frameworks and libraries', th: 'เฟรมเวิร์กและไลบรารี' },
    items: ['Next.js', 'React', 'Angular', 'Vue.js', 'NestJS', 'ASP.NET', 'Express', 'Flask', 'Tailwind CSS'],
  },
  {
    name: { en: 'Runtime, databases and tools', th: 'รันไทม์ ฐานข้อมูล และเครื่องมือ' },
    items: ['Node.js', 'PostgreSQL', 'NoSQL', 'Docker'],
  },
  {
    name: { en: 'Practices', th: 'แนวทางการทำงาน' },
    items: ['System Design', 'System Analysis', 'Technical Documentation', 'Responsive Design'],
  },
];

export const education: Education[] = [
  {
    degree: { en: 'Bachelor’s degree, Information Technology', th: 'ปริญญาตรี สาขาเทคโนโลยีสารสนเทศ' },
    school: {
      en: 'Institute of Vocational Education: Northern Region 1',
      th: 'สถาบันการอาชีวศึกษาภาคเหนือ 1',
    },
    period: { en: 'May 2025 – Present', th: 'พ.ค. 2568 – ปัจจุบัน' },
  },
  {
    degree: {
      en: 'High Vocational Certificate, Information Technology',
      th: 'ประกาศนียบัตรวิชาชีพชั้นสูง สาขาเทคโนโลยีสารสนเทศ',
    },
    school: { en: 'Chiang Mai Technical College', th: 'วิทยาลัยเทคนิคเชียงใหม่' },
    period: { en: 'May 2023 – Feb 2025', th: 'พ.ค. 2566 – ก.พ. 2568' },
    note: {
      en: 'Graduation project: Intelligence Weather Station',
      th: 'โปรเจกต์จบ: Intelligence Weather Station',
    },
  },
];

export const jobs: Job[] = [
  {
    company: { en: 'IMAZMAKER COMPANY LIMITED', th: 'บริษัท ไอแมซเมกเกอร์ จำกัด' },
    role: { en: 'Full Stack Developer, Internship', th: 'Full Stack Developer ฝึกงาน' },
    period: {
      en: 'May 2026 – Present, Chiang Mai (on-site)',
      th: 'พ.ค. 2569 – ปัจจุบัน เชียงใหม่ (On-site)',
    },
    // รอรายละเอียดงานจากเจ้าของ portfolio
    highlights: [],
  },
  {
    company: same('Soft Square Group Thailand'),
    role: { en: 'Full Stack Developer, Contract', th: 'Full Stack Developer สัญญาจ้าง' },
    period: {
      en: 'May 2024 – Apr 2025, Chiang Mai (hybrid)',
      th: 'พ.ค. 2567 – เม.ย. 2568 เชียงใหม่ (Hybrid)',
    },
    highlights: [
      {
        en: 'Developed an ERP web application using Angular and ASP.NET',
        th: 'พัฒนาเว็บแอปพลิเคชัน ERP โดยใช้ Angular และ ASP.NET',
      },
      {
        en: 'Designed and generated reports using Jaspersoft',
        th: 'ออกแบบและสร้างรายงานด้วย Jaspersoft',
      },
      {
        en: 'Managed and monitored databases using DBeaver',
        th: 'จัดการและติดตามฐานข้อมูลด้วย DBeaver',
      },
      {
        en: 'Collaborated with the development team to design and enhance the system in line with business requirements',
        th: 'ทำงานร่วมกับทีมพัฒนาเพื่อออกแบบและปรับปรุงระบบให้สอดคล้องกับความต้องการทางธุรกิจ',
      },
    ],
    certificate: {
      title: {
        en: 'SoftInter Professional Programmer Internship Certificate',
        th: 'ประกาศนียบัตรโครงการฝึกงานโปรแกรมเมอร์มืออาชีพ',
      },
      image: '/images/certificates/softinter.webp',
      width: 521,
      height: 371,
    },
  },
];

export const competition: Competition = {
  title: {
    en: 'National Vocational Skills Competition in Network Technology',
    th: 'การแข่งขันทักษะวิชาชีพระดับชาติ ทักษะเทคโนโลยีเครือข่าย',
  },
  summary: {
    en: 'A 7-hour practical challenge: build a full-stack website to a given specification, then set up and configure a self-hosted server to deploy it.',
    th: 'การแข่งขันภาคปฏิบัติ 7 ชั่วโมง พัฒนาเว็บไซต์แบบ Full-stack ตามข้อกำหนด พร้อมตั้งค่าเซิร์ฟเวอร์แบบ Self-hosted เพื่อใช้งานจริง',
  },
  rankings: [
    { level: { en: 'Provincial', th: 'ระดับจังหวัด' }, place: { en: '1st place', th: 'อันดับ 1' } },
    { level: { en: 'Regional', th: 'ระดับภาค' }, place: { en: '2nd place', th: 'อันดับ 2' } },
    { level: { en: 'National', th: 'ระดับชาติ' }, place: { en: '11th place', th: 'อันดับ 11' } },
  ],
  certificate: {
    title: {
      en: 'Certificate, National Vocational Skills Competition in Network Technology (Higher Vocational Level)',
      th: 'เกียรติบัตรการแข่งขันทักษะวิชาชีพระดับชาติ ทักษะเทคโนโลยีเครือข่าย (ระดับ ปวส.)',
    },
    image: '/images/certificates/vocational-network.webp',
    width: 1600,
    height: 1129,
  },
};

export const projects: Project[] = [
  {
    id: 'lantong',
    title: 'lantong-website',
    description: {
      en: 'Online sidecar (motorcycle attachment) sales website for Lan Thong Chiang Mai Limited Partnership, with a back-office management system and customer shop reviews.',
      th: 'เว็บไซต์ขายพ่วงข้างออนไลน์ของ หจก.ลานทองเชียงใหม่ มีระบบจัดการหลังบ้านและระบบรีวิวร้านค้าของลูกค้า',
    },
    image: { src: '/images/projects/lantong.webp', width: 1200, height: 577 },
    technologies: ['Next.js', 'JavaScript', 'MongoDB'],
    github: 'https://github.com/JarYin/lantong-website',
    live: 'https://lantongshop.com/',
  },
  {
    id: 'ai-resume',
    title: 'AI Resume',
    description: {
      en: 'Uses a person’s own data to create a resume tailored to the job position they want.',
      th: 'นำข้อมูลของผู้ใช้มาสร้างเรซูเม่ให้เหมาะกับตำแหน่งงานที่ต้องการ',
    },
    image: { src: '/images/projects/ai-resume.webp', width: 1200, height: 585 },
    technologies: ['Next.js', 'TypeScript', 'DeepSeek', 'PostgreSQL', 'Prisma', 'Stripe', 'Clerk', 'shadcn/ui'],
    github: 'https://github.com/JarYin/nextjs15-ai-resume',
    live: 'https://nextjs15-ai-resume.vercel.app/',
  },
  {
    id: 'weather-station',
    topic: 'weather',
    title: 'Intelligence Weather Station',
    description: {
      en: 'Weather website for Chiang Mai Technical College that uses the Meteorological Department’s dataset and a Random Forest model to predict tomorrow’s weather.',
      th: 'เว็บไซต์เช็กสภาพอากาศของวิทยาลัยเทคนิคเชียงใหม่ ใช้ dataset ของกรมอุตุนิยมวิทยาและโมเดล Random Forest คาดการณ์สภาพอากาศของวันพรุ่งนี้',
    },
    image: { src: '/images/projects/weather-station.webp', width: 740, height: 413 },
    technologies: [
      'Next.js',
      'TypeScript',
      'PostgreSQL',
      'Flask',
      'Prisma',
      'Docker',
      'Socket.IO',
      'Random Forest Classifier',
    ],
    github: 'https://github.com/JarYin/weathers-project',
    // ซ่อนลิงก์เว็บจริง (http://itdev.cmtc.ac.th:3001/) จนกว่าจะยืนยันว่าเปิดได้
  },
  {
    id: 'e-commerce',
    title: 'E-commerce App-clone',
    description: {
      en: 'E-commerce website built with Next.js, with a back-office management system and a shopping cart.',
      th: 'เว็บไซต์ขายของออนไลน์ที่พัฒนาด้วย Next.js มีระบบจัดการหลังบ้านและระบบตะกร้าสินค้า',
    },
    image: { src: '/images/projects/e-commerce.webp', width: 1200, height: 581 },
    technologies: [
      'Next.js',
      'TypeScript',
      'PostgreSQL',
      'Supabase',
      'Prisma',
      'Hono',
      'shadcn/ui',
      'Framer Motion',
      'Stripe',
    ],
    inProgress: true,
    github: 'https://github.com/JarYin/e-commerces',
    live: 'https://e-commerces-ten.vercel.app/',
  },
  {
    id: 'weather-hub',
    topic: 'weather',
    title: 'Weather Hub',
    description: {
      en: 'Real-time weather updates and forecasts for many locations, using data from Open-Meteo.',
      th: 'ข้อมูลสภาพอากาศแบบเรียลไทม์และพยากรณ์อากาศของสถานที่ต่างๆ โดยใช้ข้อมูลจาก Open-Meteo',
    },
    image: { src: '/images/projects/weather-hub.webp', width: 854, height: 769 },
    technologies: [
      'Next.js',
      'TypeScript',
      'PostgreSQL',
      'Neon Serverless',
      'Prisma',
      'Express',
      'shadcn/ui',
      'Animation UI',
      'Recharts',
      'Open-Meteo API',
    ],
    github: 'https://github.com/JarYin/WeatherHub',
    live: 'https://weather-hub-frontend.vercel.app',
  },
];
