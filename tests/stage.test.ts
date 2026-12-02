import { readFileSync } from 'node:fs';
import { Mesh, PerspectiveCamera, Vector3, type Object3D } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { describe, expect, it } from 'vitest';
import { stationIds } from '../src/content/stations.ts';
import { cameraFrame, poseAt } from '../src/world/framing.ts';
import { stageLayout } from '../src/world/layout.ts';
import { modelUrl } from '../src/world/model/pieces.ts';
import { deskLayout, stationPoses, type Pose, type Vector } from '../src/world/poses.ts';

const viewports = [
  [360, 740],
  [390, 844],
  [667, 375],
  [768, 1024],
  [844, 390],
  [1024, 768],
  [1440, 900],
  [2560, 1440],
] as const;

const fov = 35;

describe('stageLayout', () => {
  it('puts the panel beside the scene on landscape screens and below it on portrait ones', () => {
    expect(stageLayout(1440, 900).placement).toBe('side');
    expect(stageLayout(667, 375).placement).toBe('side');
    expect(stageLayout(360, 740).placement).toBe('bottom');
    expect(stageLayout(768, 1024).placement).toBe('bottom');
  });

  it.each(viewports)('leaves a usable area for the scene at %ix%i', (width, height) => {
    const { free } = stageLayout(width, height);
    expect(free.width).toBeGreaterThanOrEqual(300);
    expect(free.height).toBeGreaterThanOrEqual(200);
    expect(free.x + free.width).toBeLessThanOrEqual(width);
    expect(free.y + free.height).toBeLessThanOrEqual(height);
  });

  it('gives the scene more room when the bottom panel is collapsed', () => {
    expect(stageLayout(360, 740, true).free.height).toBeGreaterThan(stageLayout(360, 740).free.height);
  });
});

describe('stationPoses', () => {
  it('has one pose per station', () => {
    expect(Object.keys(stationPoses)).toEqual([...stationIds]);
  });
});

describe('poseAt', () => {
  it('rests exactly on each station', () => {
    stationIds.forEach((id, index) => {
      expect(poseAt(index).target).toEqual(stationPoses[id].target);
      expect(poseAt(index).halfWidth).toBeCloseTo(stationPoses[id].halfWidth);
    });
  });

  it('clamps progress outside the path', () => {
    expect(poseAt(-1)).toEqual(poseAt(0));
    expect(poseAt(99)).toEqual(poseAt(stationIds.length - 1));
  });
});

describe('cameraFrame', () => {
  it.each(viewports)('fits every station inside the free area at %ix%i', (width, height) => {
    const { free } = stageLayout(width, height);
    stationIds.forEach((_, index) => {
      const pose = poseAt(index);
      const { distance } = cameraFrame(pose, { width, height }, free, fov);
      const pixelsPerUnit = height / (2 * distance * Math.tan((fov * Math.PI) / 360));
      expect(2 * pose.halfWidth * pixelsPerUnit).toBeLessThanOrEqual(free.width + 0.001);
      expect(2 * pose.halfHeight * pixelsPerUnit).toBeLessThanOrEqual(free.height + 0.001);
    });
  });

  it('shifts the view so the subject is centred in the free area', () => {
    const { free } = stageLayout(1440, 900);
    const { offsetX, offsetY } = cameraFrame(poseAt(0), { width: 1440, height: 900 }, free, fov);
    expect(1440 / 2 - offsetX).toBeCloseTo(free.x + free.width / 2);
    expect(900 / 2 - offsetY).toBeCloseTo(free.y + free.height / 2);
  });
});

/** ชี้แล้ววัตถุขยาย 1.04 เท่ารอบจุดวาง (Hotspot) ส่วนที่ขยายแล้วก็ต้องยังอยู่ในพื้นที่ว่าง */
const hoverScale = 1.04;

const hovered = (points: Vector3[], origin: Vector) =>
  points.map((point) => point.clone().sub(new Vector3(...origin)).multiplyScalar(hoverScale).add(new Vector3(...origin)));

/** จุดยอดทุกจุดของชิ้นในโมเดลจริง (public/models/desk.glb) ในพิกัดโลก */
async function modelPoints(name: string) {
  const bytes = readFileSync(new URL(`../public${modelUrl}`, import.meta.url));
  const glb = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
  const scene = await new Promise<Object3D>((resolve, reject) =>
    new GLTFLoader().parse(glb, '', (gltf) => resolve(gltf.scene), reject),
  );
  scene.updateMatrixWorld(true);
  const points: Vector3[] = [];
  scene.getObjectByName(name)!.traverse((object) => {
    if (!(object instanceof Mesh)) return;
    const position = object.geometry.attributes.position;
    for (let i = 0; i < position.count; i++) {
      points.push(new Vector3().fromBufferAttribute(position, i).applyMatrix4(object.matrixWorld));
    }
  });
  return points;
}

/** กรอบบนจอ (พิกเซล) ที่จุดทั้งหมดกินพื้นที่ แบบเดียวกับ CameraRig: มุมมอง 35° เลื่อนภาพให้อยู่กลางพื้นที่ว่าง */
function screenBounds(points: Vector3[], pose: Pose, width: number, height: number) {
  const { free } = stageLayout(width, height);
  const { distance, offsetX, offsetY } = cameraFrame(pose, { width, height }, free, fov);
  const camera = new PerspectiveCamera(fov, width / height, 0.1, 200);
  const target = new Vector3(...pose.target);
  camera.position.copy(target).addScaledVector(new Vector3(...pose.direction).normalize(), distance);
  camera.lookAt(target);
  camera.setViewOffset(width, height, offsetX, offsetY, width, height);
  camera.updateMatrixWorld();
  const pixels = points.map((point) => {
    const ndc = point.clone().project(camera);
    return { x: ((ndc.x + 1) / 2) * width, y: ((1 - ndc.y) / 2) * height };
  });
  return {
    free,
    left: Math.min(...pixels.map((p) => p.x)),
    right: Math.max(...pixels.map((p) => p.x)),
    top: Math.min(...pixels.map((p) => p.y)),
    bottom: Math.max(...pixels.map((p) => p.y)),
  };
}

describe('experience station framing', () => {
  it.each(viewports)('shows the whole rack and both frames, even when hovered, at %ix%i', async (width, height) => {
    const pieces = {
      rack: hovered(await modelPoints('rack'), deskLayout.rack),
      'frame-competition': hovered(await modelPoints('frame-competition'), deskLayout.frameLeft),
      'frame-internship': hovered(await modelPoints('frame-internship'), deskLayout.frameRight),
    };
    for (const [name, points] of Object.entries(pieces)) {
      const { free, left, right, top, bottom } = screenBounds(points, stationPoses.experience, width, height);
      expect(left, `${name} ล้นซ้าย`).toBeGreaterThanOrEqual(free.x);
      expect(right, `${name} ล้นขวา`).toBeLessThanOrEqual(free.x + free.width);
      expect(top, `${name} ล้นบน`).toBeGreaterThanOrEqual(free.y);
      expect(bottom, `${name} ล้นล่าง`).toBeLessThanOrEqual(free.y + free.height);
    }
  });
});

describe('about station framing', () => {
  it.each(viewports)('shows the whole notebook and its pen, even when hovered, at %ix%i', async (width, height) => {
    const points = hovered(await modelPoints('notebook'), deskLayout.notebook);
    const { free, left, right, top, bottom } = screenBounds(points, stationPoses.about, width, height);
    expect(left, 'notebook ล้นซ้าย').toBeGreaterThanOrEqual(free.x);
    expect(right, 'notebook ล้นขวา').toBeLessThanOrEqual(free.x + free.width);
    expect(top, 'notebook ล้นบน').toBeGreaterThanOrEqual(free.y);
    expect(bottom, 'notebook ล้นล่าง').toBeLessThanOrEqual(free.y + free.height);
  });
});

describe('contact station framing', () => {
  it.each(viewports)('shows the whole phone and its dock, even when hovered, at %ix%i', async (width, height) => {
    const points = hovered(await modelPoints('phone'), deskLayout.phone);
    const { free, left, right, top, bottom } = screenBounds(points, stationPoses.contact, width, height);
    expect(left, 'phone ล้นซ้าย').toBeGreaterThanOrEqual(free.x);
    expect(right, 'phone ล้นขวา').toBeLessThanOrEqual(free.x + free.width);
    expect(top, 'phone ล้นบน').toBeGreaterThanOrEqual(free.y);
    expect(bottom, 'phone ล้นล่าง').toBeLessThanOrEqual(free.y + free.height);
  });
});

/** ก้อนเมฆลอยขึ้นลง ±0.08 (Drift) ซ้อนอยู่ใน Hotspot จึงขยายรอบจุดวางทั้งที่ลอยอยู่ */
const driftAmplitude = 0.08;

describe('overview station framing', () => {
  it.each(viewports)('shows the whole cloud and its raindrops, even when drifting and hovered, at %ix%i', async (width, height) => {
    const points = await modelPoints('cloud');
    expect(points.length, 'ไม่มีก้อนเมฆในโมเดล').toBeGreaterThan(0);
    for (const drift of [-driftAmplitude, driftAmplitude]) {
      const drifted = hovered(
        points.map((point) => point.clone().setY(point.y + drift)),
        deskLayout.cloud,
      );
      const { free, left, right, top, bottom } = screenBounds(drifted, stationPoses.overview, width, height);
      expect(left, 'cloud ล้นซ้าย').toBeGreaterThanOrEqual(free.x);
      expect(right, 'cloud ล้นขวา').toBeLessThanOrEqual(free.x + free.width);
      expect(top, 'cloud ล้นบน').toBeGreaterThanOrEqual(free.y);
      expect(bottom, 'cloud ล้นล่าง').toBeLessThanOrEqual(free.y + free.height);
    }
  });

  it.each(viewports)('shows every piece on the desk, even when hovered, at %ix%i', async (width, height) => {
    const pieces = {
      computer: hovered(await modelPoints('computer'), deskLayout.computer),
      notebook: hovered(await modelPoints('notebook'), deskLayout.notebook),
      rack: hovered(await modelPoints('rack'), deskLayout.rack),
      'frame-competition': hovered(await modelPoints('frame-competition'), deskLayout.frameLeft),
      'frame-internship': hovered(await modelPoints('frame-internship'), deskLayout.frameRight),
      phone: hovered(await modelPoints('phone'), deskLayout.phone),
    };
    for (const [name, points] of Object.entries(pieces)) {
      const { free, left, right, top, bottom } = screenBounds(points, stationPoses.overview, width, height);
      expect(left, `${name} ล้นซ้าย`).toBeGreaterThanOrEqual(free.x);
      expect(right, `${name} ล้นขวา`).toBeLessThanOrEqual(free.x + free.width);
      expect(top, `${name} ล้นบน`).toBeGreaterThanOrEqual(free.y);
      expect(bottom, `${name} ล้นล่าง`).toBeLessThanOrEqual(free.y + free.height);
    }
  });

  // โต๊ะเป็นฉากหลัง กว้างกว่ากรอบจึงล้นซ้ายขวาได้ แต่ขอบหน้าโต๊ะต้องเห็น ไม่จมใต้แผงด้านล่าง
  it.each(viewports)('shows the front edge of the desk at %ix%i', async (width, height) => {
    const points = await modelPoints('desk');
    expect(points.length, 'ไม่มีโต๊ะในโมเดล').toBeGreaterThan(0);
    const { free, top, bottom } = screenBounds(points, stationPoses.overview, width, height);
    expect(top, 'desk ล้นบน').toBeGreaterThanOrEqual(free.y);
    expect(bottom, 'ขอบหน้าโต๊ะล้นล่าง').toBeLessThanOrEqual(free.y + free.height);
  });
});
