export type Language = 'en' | 'th';

/** ข้อความที่ต้องมีครบทั้งสองภาษา */
export type Localized = Record<Language, string>;

/** เรซูเม่หนึ่งภาษา: ไฟล์ PDF และภาพของใบเดียวกัน ต้องอัปเดตคู่กัน */
export interface ResumeSheet {
  pdf: string;
  image: string;
  width: number;
  height: number;
}

export interface SkillGroup {
  name: Localized;
  items: string[];
}

export interface Education {
  degree: Localized;
  school: Localized;
  period: Localized;
  /** เกรดเฉลี่ย เช่น 3.80 */
  grade?: string;
  note?: Localized;
  activities?: Localized[];
}

export interface Certificate {
  title: Localized;
  image: string;
  width: number;
  height: number;
}

export interface Job {
  company: Localized;
  role: Localized;
  period: Localized;
  highlights: Localized[];
  /** หลักสูตรอบรมที่มากับงานนี้ */
  training?: Training;
  certificate?: Certificate;
}

export interface Training {
  title: Localized;
  issuer: Localized;
  period: Localized;
  gains: Localized[];
}

/** โพสต์ให้ความรู้ที่เผยแพร่บนโซเชียล */
export interface Post {
  title: Localized;
  summary: Localized;
  url: string;
  language: Language;
}

export interface Ranking {
  level: Localized;
  place: Localized;
}

export interface Competition {
  title: Localized;
  summary: Localized;
  issuer: Localized;
  date: Localized;
  tasks: Localized[];
  /** เรียงจากระดับต้นไปสูงสุด */
  rankings: Ranking[];
  certificate: Certificate;
}

export interface Project {
  id: string;
  title: string;
  description: Localized;
  image: { src: string; width: number; height: number };
  technologies: string[];
  /** ใช้จัดกลุ่มในโลก 3D: ก้อนเมฆพาไปดูโปรเจกต์สภาพอากาศ */
  topic?: 'weather';
  inProgress?: boolean;
  github: string;
  /** ไม่ใส่ = ไม่แสดงปุ่มดูเว็บจริง */
  live?: string;
}
