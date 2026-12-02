import type { StationId } from '../content/stations.ts';

export type Vector = [number, number, number];

export interface Pose {
  /** จุดที่กล้องมอง */
  target: Vector;
  /** ทิศจากจุดที่มองไปหากล้อง */
  direction: Vector;
  /** ครึ่งความกว้างและครึ่งความสูงของสิ่งที่ต้องเห็นครบ (หน่วยในฉาก) */
  halfWidth: number;
  halfHeight: number;
}

/** ตำแหน่งวัตถุบนโต๊ะ ใช้ทั้งวางวัตถุและเล็งกล้อง */
export const deskLayout = {
  computer: [0, 0, -0.6] as Vector,
  notebook: [-2.9, 0, 0.7] as Vector,
  rack: [3.15, 0, -0.9] as Vector,
  frameLeft: [1.95, 0, -0.2] as Vector,
  frameRight: [4.25, 0, -0.15] as Vector,
  phone: [-1.55, 0, 1.45] as Vector,
  cloud: [-2.7, 2.9, -0.9] as Vector,
};

export const stationPoses: Record<StationId, Pose> = {
  overview: { target: [0, 1.25, 0], direction: [0, 0.36, 1], halfWidth: 4.6, halfHeight: 2.5 },
  about: { target: [-2.9, 0.2, 0.7], direction: [0.12, 1.15, 0.85], halfWidth: 1.15, halfHeight: 0.95 },
  experience: { target: [3.1, 0.95, -0.6], direction: [-0.12, 0.34, 1], halfWidth: 1.75, halfHeight: 1.3 },
  projects: { target: [0, 1.4, -0.55], direction: [0, 0.08, 1], halfWidth: 1.5, halfHeight: 1.15 },
  contact: { target: [-1.55, 0.6, 1.45], direction: [-0.1, 0.28, 1], halfWidth: 0.65, halfHeight: 0.8 },
};
