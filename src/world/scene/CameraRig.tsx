import { useFrame } from '@react-three/fiber';
import { useRef, type RefObject } from 'react';
import { MathUtils, PerspectiveCamera, Vector3 } from 'three';
import { cameraFrame, poseAt } from '../framing.ts';
import type { Rect } from '../layout.ts';

interface Props {
  progress: RefObject<{ value: number }>;
  free: Rect;
}

export default function CameraRig({ progress, free }: Props) {
  const smooth = useRef<{ distance: number; offsetX: number; offsetY: number } | null>(null);
  const target = useRef(new Vector3());
  const direction = useRef(new Vector3());

  useFrame(({ camera, size }, delta) => {
    const perspective = camera as PerspectiveCamera;
    const pose = poseAt(progress.current.value);
    const goal = cameraFrame(pose, size, free, perspective.fov);

    // หน่วงเมื่อพื้นที่ว่างเปลี่ยน (ย่อแผง, หมุนจอ) ส่วนการเดินทางระหว่างจุด GSAP หน่วงให้แล้ว
    const previous = smooth.current ?? goal;
    const damp = (from: number, to: number) => MathUtils.damp(from, to, 8, delta);
    const next = {
      distance: damp(previous.distance, goal.distance),
      offsetX: damp(previous.offsetX, goal.offsetX),
      offsetY: damp(previous.offsetY, goal.offsetY),
    };
    smooth.current = next;

    target.current.set(...pose.target);
    direction.current.set(...pose.direction).normalize();
    perspective.position.copy(target.current).addScaledVector(direction.current, next.distance);
    perspective.lookAt(target.current);
    perspective.setViewOffset(size.width, size.height, next.offsetX, next.offsetY, size.width, size.height);
  });

  return null;
}
