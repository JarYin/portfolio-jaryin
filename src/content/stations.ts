/** ลำดับจุดของเว็บ ใช้ร่วมกันทั้งโหมดอ่านเร็วและโลก 3D (เฟส 2) */
export const stationIds = ['overview', 'about', 'experience', 'projects', 'contact'] as const;

export type StationId = (typeof stationIds)[number];
