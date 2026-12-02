/** ชิ้นส่วนพื้นฐานของฉาก: ผิวดินปั้น วัตถุที่กดได้ และภาพบนวัตถุ */
import { RoundedBox, useTexture } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Group, MathUtils, SRGBColorSpace } from 'three';
import { coverCrop } from '../coverCrop.ts';
import type { Vector } from '../poses.ts';
import { colors } from './palette.ts';

export function Clay({ color }: { color: string }) {
  return <meshStandardMaterial color={color} roughness={0.92} metalness={0} />;
}

interface BlockProps {
  size: Vector;
  radius?: number;
  color: string;
  position?: Vector;
}

/** กล่องมุมมนผิวดินปั้น */
export function Block({ size, radius = 0.08, color, position }: BlockProps) {
  return (
    <RoundedBox args={size} radius={Math.min(radius, Math.min(...size) / 2.05)} smoothness={4} position={position}>
      <Clay color={color} />
    </RoundedBox>
  );
}

interface HotspotProps {
  position: Vector;
  rotation?: Vector;
  onSelect: () => void;
  children: ReactNode;
}

/** กลุ่มวัตถุที่กดได้: ชี้แล้วขยายเล็กน้อย */
export function Hotspot({ position, rotation, onSelect, children }: HotspotProps) {
  const group = useRef<Group>(null);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (!hovered) return;
    document.body.style.cursor = 'pointer';
    return () => {
      document.body.style.cursor = '';
    };
  }, [hovered]);

  useFrame((_, delta) => {
    const scale = group.current!.scale;
    scale.setScalar(MathUtils.damp(scale.x, hovered ? 1.04 : 1, 12, delta));
  });

  return (
    <group
      ref={group}
      position={position}
      rotation={rotation}
      onPointerOver={(event) => {
        event.stopPropagation();
        if (event.pointerType === 'mouse') setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
      onClick={(event) => {
        event.stopPropagation();
        // ลากนิ้วเพื่อเลื่อนหน้าไม่นับเป็นการกด
        if (event.delta < 8) onSelect();
      }}
    >
      {children}
    </group>
  );
}

interface PictureProps {
  src: string;
  imageSize: { width: number; height: number };
  size: [number, number];
  position?: Vector;
}

function PictureMesh({ src, imageSize, size, position }: PictureProps) {
  const source = useTexture(src);
  const texture = useMemo(() => {
    const copy = source.clone();
    const crop = coverCrop(imageSize.width / imageSize.height, size[0] / size[1]);
    copy.repeat.set(...crop.repeat);
    copy.offset.set(...crop.offset);
    copy.colorSpace = SRGBColorSpace;
    copy.anisotropy = 4;
    copy.needsUpdate = true;
    return copy;
  }, [source, imageSize.width, imageSize.height, size]);

  useEffect(() => () => texture.dispose(), [texture]);

  return (
    <mesh position={position}>
      <planeGeometry args={size} />
      <meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
  );
}

/** ภาพแปะบนวัตถุ ระหว่างโหลดเป็นแผ่นสีเรียบ ฉากที่เหลือจึงขึ้นก่อนได้ */
export function Picture(props: PictureProps) {
  return (
    <Suspense
      fallback={
        <mesh position={props.position}>
          <planeGeometry args={props.size} />
          <meshBasicMaterial color={colors.mist} toneMapped={false} />
        </mesh>
      }
    >
      <PictureMesh {...props} />
    </Suspense>
  );
}
