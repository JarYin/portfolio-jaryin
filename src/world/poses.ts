import type { StationId } from '../content/stations.ts';
import type { PieceName } from './model/pieces.ts';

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

/**
 * จุดวางรูปทรงชั่วคราว (ระหว่างโหลดและเมื่อโหลดโมเดลไม่สำเร็จ) และจุดขยายเมื่อชี้ของรูปทรงเหล่านั้น
 * ชิ้นจากโมเดลวางและขยายรอบตำแหน่ง node ในโมเดลเอง ไม่ได้ใช้ค่าเหล่านี้ กล้องก็ไม่ได้เล็งตามนี้
 */
export const deskLayout: Record<Exclude<PieceName, 'desk'>, Vector> = {
  computer: [0, 0, -0.6],
  notebook: [-2.9, 0, 0.7],
  rack: [3.15, 0, -0.9],
  'frame-competition': [1.95, 0, -0.2],
  'frame-internship': [4.25, 0, -0.15],
  phone: [-1.55, 0, 1.45],
  cloud: [-2.7, 2.9, -0.9],
};

export const stationPoses: Record<StationId, Pose> = {
  overview: { target: [0.45, 1.1, 0], direction: [0, 0.36, 1], halfWidth: 4.85, halfHeight: 2.5 },
  about: { target: [-2.8, 0.2, 0.7], direction: [0.12, 1.15, 0.85], halfWidth: 1.2, halfHeight: 0.95 },
  experience: { target: [3.1, 1.05, -0.6], direction: [-0.12, 0.34, 1], halfWidth: 1.9, halfHeight: 1.4 },
  projects: { target: [0.08, 0.92, 0], direction: [0, 0.3, 1], halfWidth: 1.55, halfHeight: 1.6 },
  contact: { target: [-1.55, 0.6, 1.45], direction: [-0.1, 0.28, 1], halfWidth: 0.65, halfHeight: 0.8 },
};
