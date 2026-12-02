/** ชิ้นส่วนพื้นฐานของฉาก: ผิวดินปั้น วัตถุที่กดได้ และภาพบนวัตถุ */
import { RoundedBox, useTexture } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Group, MathUtils, SRGBColorSpace, type Mesh } from 'three';
import { coverCrop } from '../coverCrop.ts';
import type { Vector } from '../poses.ts';
import { clayFinish, colors } from './palette.ts';

export function Clay({ color }: { color: string }) {
  return <meshStandardMaterial color={color} {...clayFinish} />;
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
  /** ขนาดพื้นที่ภาพ: แผ่นสี่เหลี่ยมของรูปทรงชั่วคราว และสัดส่วนที่ใช้ตัดภาพ */
  size: readonly [number, number];
  position?: Vector;
  /** พื้นผิวภาพจากโมเดล: ใช้รูปร่างและตำแหน่งของ mesh นี้แทนแผ่นสี่เหลี่ยม */
  surface?: Mesh;
}

/** แผ่นที่ภาพไปแปะ: พื้นผิวจากโมเดล หรือแผ่นสี่เหลี่ยมของรูปทรงชั่วคราว */
type SurfaceProps = Pick<PictureProps, 'size' | 'position' | 'surface'> & { children: ReactNode };

function PictureSurface({ size, position, surface, children }: SurfaceProps) {
  if (surface) {
    return (
      <mesh geometry={surface.geometry} position={surface.position} quaternion={surface.quaternion} scale={surface.scale}>
        {children}
      </mesh>
    );
  }
  return (
    <mesh position={position}>
      <planeGeometry args={[size[0], size[1]]} />
      {children}
    </mesh>
  );
}

function PictureMesh({ src, imageSize, ...place }: PictureProps) {
  const source = useTexture(src);
  const [width, height] = place.size;
  // พิกัด texture ของโมเดลตามแบบ glTF (v = 0 อยู่บน) ส่วนแผ่นของ three.js กลับกัน
  const coordinates = place.surface ? 'gltf' : 'three';
  const texture = useMemo(() => {
    const copy = source.clone();
    const crop = coverCrop(imageSize.width / imageSize.height, width / height, coordinates);
    copy.repeat.set(...crop.repeat);
    copy.offset.set(...crop.offset);
    copy.flipY = crop.flipY;
    copy.colorSpace = SRGBColorSpace;
    copy.anisotropy = 4;
    copy.needsUpdate = true;
    return copy;
  }, [source, imageSize.width, imageSize.height, width, height, coordinates]);

  useEffect(() => () => texture.dispose(), [texture]);

  return (
    <PictureSurface {...place}>
      <meshBasicMaterial map={texture} toneMapped={false} />
    </PictureSurface>
  );
}

/** ภาพแปะบนวัตถุ ระหว่างโหลดเป็นแผ่นสีเรียบ ฉากที่เหลือจึงขึ้นก่อนได้ */
export function Picture(props: PictureProps) {
  return (
    <Suspense
      fallback={
        <PictureSurface size={props.size} position={props.position} surface={props.surface}>
          <meshBasicMaterial color={colors.mist} toneMapped={false} />
        </PictureSurface>
      }
    >
      <PictureMesh {...props} />
    </Suspense>
  );
}

/** ลอยขึ้นลงช้าๆ หยุดนิ่งเมื่อคนดูตั้งลดการเคลื่อนไหว */
export function Drift({ still, children }: { still: boolean; children: ReactNode }) {
  const group = useRef<Group>(null);

  useFrame(({ clock }) => {
    if (!still) group.current!.position.y = Math.sin(clock.elapsedTime * 1.1) * 0.08;
  });

  return <group ref={group}>{children}</group>;
}
