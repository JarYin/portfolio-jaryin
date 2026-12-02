import { stationIds } from '../content/stations.ts';
import type { Rect } from './layout.ts';
import { stationPoses, type Pose, type Vector } from './poses.ts';

const lerp = (from: number, to: number, t: number) => from + (to - from) * t;

const lerpVector = (from: Vector, to: Vector, t: number): Vector => [
  lerp(from[0], to[0], t),
  lerp(from[1], to[1], t),
  lerp(from[2], to[2], t),
];

/** ท่ากล้องที่ตำแหน่งใดๆ บนเส้นทาง: 0 = จุดแรก, 1 = จุดที่สอง ไปเรื่อยๆ */
export function poseAt(progress: number): Pose {
  const last = stationIds.length - 1;
  const clamped = Math.min(last, Math.max(0, progress));
  const index = Math.min(last - 1, Math.floor(clamped));
  const raw = clamped - index;
  const t = raw * raw * (3 - 2 * raw);
  const from = stationPoses[stationIds[index]];
  const to = stationPoses[stationIds[index + 1]];
  // ถอยออกเล็กน้อยระหว่างทาง ให้เห็นว่ากำลังไปไหนบนโต๊ะ
  const lift = 1 + Math.sin(Math.PI * t) * 0.35;

  return {
    target: lerpVector(from.target, to.target, t),
    direction: lerpVector(from.direction, to.direction, t),
    halfWidth: lerp(from.halfWidth, to.halfWidth, t) * lift,
    halfHeight: lerp(from.halfHeight, to.halfHeight, t) * lift,
  };
}

/**
 * ระยะกล้องที่ทำให้สิ่งที่มองพอดีกับพื้นที่ว่าง และค่าเลื่อนภาพ (สำหรับ setViewOffset)
 * ให้มันอยู่กลางพื้นที่ว่างแทนกลางจอ
 */
export function cameraFrame(pose: Pose, canvas: { width: number; height: number }, free: Rect, fov: number) {
  const tan = Math.tan((fov * Math.PI) / 360);
  const distance = Math.max(
    (pose.halfWidth * canvas.height) / (tan * free.width),
    (pose.halfHeight * canvas.height) / (tan * free.height),
  );
  return {
    distance,
    offsetX: canvas.width / 2 - (free.x + free.width / 2),
    offsetY: canvas.height / 2 - (free.y + free.height / 2),
  };
}
