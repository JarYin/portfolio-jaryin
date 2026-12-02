/**
 * วัตถุบนโต๊ะทั้งชุดจากโมเดล Blender
 * ระหว่างโหลดและเมื่อโหลดโมเดลไม่สำเร็จ (รวมถึงโมเดลขาดชิ้น) แสดงรูปทรงชั่วคราวทั้งชุด ไม่พาไปโหมดอ่านเร็ว
 */
import { useLoader } from '@react-three/fiber';
import { Suspense, useEffect, useMemo } from 'react';
import { Mesh, type Material, type Object3D } from 'three';
// ใช้ GLTFLoader ของ three.js ตรงๆ ไม่ใช้ useGLTF ของ drei ซึ่งตั้งตัวถอดรหัส Draco จากเว็บภายนอกไว้
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import ErrorBoundary from '../../components/ErrorBoundary.tsx';
import { competition, jobs, profile } from '../../content/portfolio.ts';
import type { StationId } from '../../content/stations.ts';
import type { Language, Project } from '../../content/types.ts';
import { bindDesk, type BoundPiece } from '../model/bindPiece.ts';
import { modelUrl, pieceNames, surfaces, type PieceName, type SurfaceName } from '../model/pieces.ts';
import { Cloud, Computer, Desk, Frame, Notebook, Phone, ServerRack } from './DeskObjects.tsx';
import { Drift, Hotspot, Picture } from './parts.tsx';

export type DeskTarget = StationId | 'cloud';

interface DeskProps {
  screenImage: Project['image'];
  language: Language;
  /** คนดูตั้งลดการเคลื่อนไหว: ก้อนเมฆไม่ลอย */
  still: boolean;
  onSelect: (target: DeskTarget) => void;
}

/** กดชิ้นไหนพาไปไหน (โต๊ะกดไม่ได้) */
const pieceTarget: Record<PieceName, DeskTarget | null> = {
  desk: null,
  computer: 'projects',
  notebook: 'about',
  rack: 'experience',
  'frame-competition': 'experience',
  'frame-internship': 'experience',
  phone: 'contact',
  cloud: 'cloud',
};

function Placeholder({ name, screenImage, language, still, onSelect }: DeskProps & { name: PieceName }) {
  const select = () => onSelect(pieceTarget[name]!);
  switch (name) {
    case 'desk':
      return <Desk />;
    case 'computer':
      return <Computer image={screenImage} onSelect={select} />;
    case 'notebook':
      return <Notebook onSelect={select} />;
    case 'rack':
      return <ServerRack onSelect={select} />;
    case 'frame-competition':
    case 'frame-internship':
      return <Frame name={name} onSelect={select} />;
    case 'phone':
      return <Phone language={language} onSelect={select} />;
    case 'cloud':
      return <Cloud still={still} onSelect={select} />;
  }
}

function Placeholders(props: DeskProps) {
  return pieceNames.map((name) => <Placeholder key={name} name={name} {...props} />);
}

/** ภาพที่เว็บใส่บนพื้นผิวแต่ละแห่ง มาจากข้อมูลกลาง ไม่ได้ฝังในโมเดล */
function surfaceImage(name: SurfaceName, { screenImage, language }: DeskProps) {
  const internship = jobs.find((job) => job.certificate)?.certificate;
  const image = {
    'computer-screen': { src: screenImage.src, size: screenImage },
    'phone-screen': { src: profile.resume[language].image, size: profile.resume[language] },
    'frame-competition-picture': { src: competition.certificate.image, size: competition.certificate },
    'frame-internship-picture': internship && { src: internship.image, size: internship },
  }[name];
  return image ?? null;
}

const materialsOf = (root: Object3D) => {
  const materials: Material[] = [];
  root.traverse((object) => {
    if (object instanceof Mesh) materials.push(...[object.material].flat());
  });
  return materials;
};

function ModelPiece({ piece, name, ...props }: DeskProps & { piece: BoundPiece; name: PieceName }) {
  // วัสดุผิวดินปั้นสร้างใหม่ทุกครั้งที่ผูก จึงต้องคืนหน่วยความจำเอง (geometry เป็นของโมเดลที่โหลดไว้)
  useEffect(() => () => materialsOf(piece.body).forEach((material) => material.dispose()), [piece]);

  const pictures = Object.entries(piece.surfaces).map(([surfaceName, mesh]) => {
    const image = surfaceImage(surfaceName as SurfaceName, props);
    return (
      image && (
        <Picture
          key={surfaceName}
          src={image.src}
          imageSize={image.size}
          size={surfaces[surfaceName as SurfaceName].size}
          surface={mesh}
        />
      )
    );
  });
  const content = (
    <>
      <primitive object={piece.body} />
      {pictures}
    </>
  );
  const body = name === 'cloud' ? <Drift still={props.still}>{content}</Drift> : content;
  const target = pieceTarget[name];

  if (!target) return <group position={piece.position}>{body}</group>;
  return (
    <Hotspot position={piece.position} onSelect={() => props.onSelect(target)}>
      {body}
    </Hotspot>
  );
}

function ModelDesk(props: DeskProps) {
  const { scene } = useLoader(GLTFLoader, modelUrl);
  const desk = useMemo(() => bindDesk(scene), [scene]);
  return pieceNames.map((name) => <ModelPiece key={name} piece={desk[name]} name={name} {...props} />);
}

const reportModelFailure = () => console.warn('โหลดโมเดลโต๊ะทำงานไม่สำเร็จ ใช้รูปทรงชั่วคราวแทน');

export default function DeskPieces(props: DeskProps) {
  const placeholders = <Placeholders {...props} />;
  return (
    <ErrorBoundary onError={reportModelFailure} fallback={placeholders}>
      <Suspense fallback={placeholders}>
        <ModelDesk {...props} />
      </Suspense>
    </ErrorBoundary>
  );
}
