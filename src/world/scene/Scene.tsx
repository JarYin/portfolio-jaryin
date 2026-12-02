import { ContactShadows, PerformanceMonitor, useTexture } from '@react-three/drei';
import { Canvas, useThree } from '@react-three/fiber';
import { useEffect, useState, type RefObject } from 'react';
import { projects } from '../../content/portfolio.ts';
import type { StationId } from '../../content/stations.ts';
import type { Language, Project } from '../../content/types.ts';
import type { Rect } from '../layout.ts';
import CameraRig from './CameraRig.tsx';
import { Cloud, Computer, Desk, Frames, Notebook, Phone, ServerRack } from './DeskObjects.tsx';

interface Props {
  progress: RefObject<{ value: number }>;
  free: Rect;
  screenImage: Project['image'];
  language: Language;
  onSelect: (object: StationId | 'cloud') => void;
  onFail: () => void;
}

/**
 * การ์ดจอเลิกแสดงผลระหว่างที่ฉากยังเปิดอยู่
 * ต้องเลิกฟังเมื่อปิดฉาก เพราะ R3F ทิ้ง context เองตอนนั้น ซึ่งไม่ใช่ความล้มเหลว
 */
function ContextLossWatch({ onLost }: { onLost: () => void }) {
  const canvas = useThree((state) => state.gl.domElement);

  useEffect(() => {
    canvas.addEventListener('webglcontextlost', onLost);
    return () => canvas.removeEventListener('webglcontextlost', onLost);
  }, [canvas, onLost]);

  return null;
}

export default function Scene({ progress, free, screenImage, language, onSelect, onFail }: Props) {
  const [dpr, setDpr] = useState(() => Math.min(window.devicePixelRatio, 1.75));
  const [still] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);

  // โหลดภาพโปรเจกต์ล่วงหน้า เปลี่ยนงานแล้วจอคอมไม่กะพริบ
  useEffect(() => projects.forEach((project) => useTexture.preload(project.image.src)), []);

  return (
    <Canvas
      flat
      dpr={dpr}
      camera={{ fov: 35, near: 0.1, far: 200, position: [0, 4, 20] }}
      gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
    >
      {/* เครื่องช้า: ลดความละเอียดแทนการกระตุก */}
      <PerformanceMonitor onDecline={() => setDpr(1)} />
      <ContextLossWatch onLost={onFail} />
      <CameraRig progress={progress} free={free} />

      <hemisphereLight args={['#ffffff', '#a9bde8', 2.15]} />
      <directionalLight position={[-4, 7, 6]} intensity={1.25} />

      <Desk />
      <Computer image={screenImage} onSelect={() => onSelect('projects')} />
      <Notebook onSelect={() => onSelect('about')} />
      <ServerRack onSelect={() => onSelect('experience')} />
      <Frames onSelect={() => onSelect('experience')} />
      <Phone language={language} onSelect={() => onSelect('contact')} />
      <Cloud still={still} onSelect={() => onSelect('cloud')} />

      {/* เงานุ่มใต้วัตถุและใต้โต๊ะ คำนวณครั้งเดียวเพราะวัตถุไม่ย้ายที่ */}
      <ContactShadows frames={1} position={[0, 0.006, 0]} scale={12} far={2.4} blur={2.2} opacity={0.32} color="#1e3a8a" />
      <ContactShadows frames={1} position={[0, -1.15, 0]} scale={16} far={1} blur={3} opacity={0.28} color="#1e3a8a" />
    </Canvas>
  );
}
