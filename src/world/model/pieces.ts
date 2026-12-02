/**
 * ข้อตกลงระหว่างโมเดล Blender กับเว็บ: ชื่อ node ตายตัว พื้นผิวภาพ และจุดที่วัตถุแต่ละชิ้นเป็นตัวหลัก
 * ไฟล์ต้นฉบับอยู่ที่ models/desk.blend ส่งออกเป็น public/models/desk.glb ไฟล์เดียวทั้งโต๊ะ
 */
import { competition, jobs } from '../../content/portfolio.ts';
import type { StationId } from '../../content/stations.ts';

export const modelUrl = '/models/desk.glb';

/** วัตถุระดับบนสุดในโมเดล */
export const pieceNames = [
  'desk',
  'computer',
  'notebook',
  'rack',
  'frame-competition',
  'frame-internship',
  'phone',
  'cloud',
] as const;

export type PieceName = (typeof pieceNames)[number];

/**
 * ชิ้นที่ปั้นเสร็จและเจ้าของ portfolio อนุมัติแล้ว ใช้ node จากโมเดล
 * ชิ้นที่ไม่อยู่ในรายชื่อใช้รูปทรงชั่วคราวต่อไป (ว่าง = ไม่โหลดโมเดลเลย)
 */
export const deliveredPieces: readonly PieceName[] = [
  'computer',
  'rack',
  'notebook',
  'phone',
  'frame-competition',
  'frame-internship',
  'cloud',
  'desk',
];

const internship = jobs.find((job) => job.certificate)?.certificate;
const frameWidth = 0.9;

/** แผ่นภาพของกรอบรูป กว้างตายตัว สูงตามสัดส่วนของประกาศนียบัตร */
const frameSize = (certificate: { width: number; height: number } | undefined): [number, number] =>
  certificate ? [frameWidth, (frameWidth * certificate.height) / certificate.width] : [frameWidth, frameWidth];

/**
 * พื้นผิวที่เว็บใส่ภาพตอนทำงาน: mesh แยกชิ้น แผ่นเรียบ พิกัด texture เต็มช่วง 0–1
 * size คือขนาดที่ตั้งใจ (หน่วยในฉาก) ใช้ทั้งเป็นสัดส่วนที่ต้องได้และขนาดของรูปทรงชั่วคราว
 */
export const surfaces = {
  'computer-screen': { piece: 'computer', size: [2.3, 1.42] },
  'phone-screen': { piece: 'phone', size: [0.54, 0.98] },
  'frame-competition-picture': { piece: 'frame-competition', size: frameSize(competition.certificate) },
  'frame-internship-picture': { piece: 'frame-internship', size: frameSize(internship) },
} as const satisfies Record<string, { piece: PieceName; size: readonly [number, number] }>;

export type SurfaceName = keyof typeof surfaces;

export const surfaceNames = Object.keys(surfaces) as SurfaceName[];

export const surfacesOf = (piece: PieceName) => surfaceNames.filter((name) => surfaces[name].piece === piece);

/** จุดที่กล้องเล็งวัตถุชิ้นนั้นเป็นตัวหลัก: วัตถุต้องอยู่ในกรอบกล้องของจุดนี้ */
export const pieceStation: Record<PieceName, StationId> = {
  desk: 'overview',
  computer: 'projects',
  notebook: 'about',
  rack: 'experience',
  'frame-competition': 'experience',
  'frame-internship': 'experience',
  phone: 'contact',
  cloud: 'overview',
};
