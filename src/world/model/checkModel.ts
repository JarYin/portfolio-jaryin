/**
 * ตรวจไฟล์โมเดล (GLB) ตามข้อตกลงโดยไม่ต้องใช้ WebGL แล้วรายงานว่าผิดตรงไหน
 * ใช้ในเทสต์เท่านั้น เว็บไม่ได้ import ไฟล์นี้
 */
import { Mesh, Vector2, Vector3, type Object3D } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { stationPoses } from '../poses.ts';
import { pieceNames, pieceStation, surfaces, surfacesOf, type PieceName, type SurfaceName } from './pieces.ts';

export type ModelRule =
  | 'not-glb'
  | 'file-size'
  | 'triangles'
  | 'external-uri'
  | 'texture'
  | 'extension'
  | 'missing-node'
  | 'out-of-frame'
  | 'surface-uv'
  | 'surface-not-flat'
  | 'surface-flipped'
  | 'surface-aspect';

export interface ModelProblem {
  rule: ModelRule;
  /** ชื่อ node ที่ผิด หรือ 'file' เมื่อเป็นเรื่องของทั้งไฟล์ */
  subject: string;
  detail: string;
}

export const modelBudget = { bytes: 1_000_000, triangles: 100_000 };

/** สัดส่วนพื้นผิวภาพคลาดจากที่ตกลงได้ไม่เกิน 3% ภาพยังไม่ดูยืด */
const aspectTolerance = 0.03;

/**
 * กรอบกล้องของจุดคือส่วนที่ต้องเห็นครบ พื้นผิวภาพจึงต้องอยู่ในกรอบทั้งหมด
 * ส่วนตัววัตถุล้นกรอบได้บ้าง (ฐานจอ คีย์บอร์ด) แต่ไม่เกินครึ่งหนึ่งของกรอบ
 */
const pieceFrameMargin = 1.5;

/**
 * extension ที่ยอมให้มีในไฟล์: เฉพาะที่ไฟล์ส่งออกจาก Blender ใช้จริง (ตอนนี้ไม่มีเลย)
 * จะเพิ่มต้องเป็นตัวที่ GLTFLoader ของ three.js เปิดเองได้ ไม่ต้องโหลดตัวถอดรหัสเพิ่ม
 */
const allowedExtensions: readonly string[] = [];

interface GltfJson {
  buffers?: { uri?: string }[];
  images?: { uri?: string }[];
  textures?: unknown[];
  extensionsUsed?: string[];
}

/** อ่านส่วน JSON ของ GLB เอง เพื่อตรวจก่อนให้ loader เปิด (loader จะพยายามโหลดไฟล์ภายนอกหรือหาตัวถอดรหัส) */
function readJson(glb: ArrayBuffer): GltfJson | null {
  if (glb.byteLength < 20) return null;
  const view = new DataView(glb);
  if (view.getUint32(0, true) !== 0x46546c67 || view.getUint32(16, true) !== 0x4e4f534a) return null;
  try {
    return JSON.parse(new TextDecoder().decode(new Uint8Array(glb, 20, view.getUint32(12, true))));
  } catch {
    return null;
  }
}

/** เปิด GLB ด้วย loader ตัวเดียวกับเว็บ */
export function parseGlb(glb: ArrayBuffer) {
  return new Promise<Object3D>((resolve, reject) => {
    new GLTFLoader().parse(glb, '', (gltf) => resolve(gltf.scene), reject);
  });
}

interface Corner {
  position: Vector3;
  uv: Vector2 | null;
}

/** สามเหลี่ยมทุกรูปใต้ node ในพิกัดโลก */
function trianglesOf(node: Object3D) {
  const triangles: [Corner, Corner, Corner][] = [];
  node.traverse((object) => {
    if (!(object instanceof Mesh)) return;
    const geometry = object.geometry;
    const position = geometry.attributes.position;
    const uv = geometry.attributes.uv;
    const corner = (index: number): Corner => ({
      position: new Vector3().fromBufferAttribute(position, index).applyMatrix4(object.matrixWorld),
      uv: uv ? new Vector2().fromBufferAttribute(uv, index) : null,
    });
    const count = geometry.index ? geometry.index.count : position.count;
    const at = (i: number) => (geometry.index ? geometry.index.getX(i) : i);
    for (let i = 0; i + 2 < count; i += 3) triangles.push([corner(at(i)), corner(at(i + 1)), corner(at(i + 2))]);
  });
  return triangles;
}

/**
 * ทิศขวาของภาพ (u เพิ่ม) และทิศลงของภาพ (v เพิ่ม ตามแบบ glTF) ในพิกัดโลก
 * ยาวเท่าช่วง texture 0–1 จึงเป็นขนาดของภาพบนพื้นผิวด้วย
 */
function imageAxes([a, b, c]: [Corner, Corner, Corner]) {
  const e1 = b.position.clone().sub(a.position);
  const e2 = c.position.clone().sub(a.position);
  const [du1, dv1] = [b.uv!.x - a.uv!.x, b.uv!.y - a.uv!.y];
  const [du2, dv2] = [c.uv!.x - a.uv!.x, c.uv!.y - a.uv!.y];
  const r = du1 * dv2 - du2 * dv1;
  if (Math.abs(r) < 1e-9) return null;
  return {
    right: e1.clone().multiplyScalar(dv2).addScaledVector(e2, -dv1).divideScalar(r),
    down: e2.clone().multiplyScalar(du1).addScaledVector(e1, -du2).divideScalar(r),
    normal: e1.clone().cross(e2).normalize(),
  };
}

/** ทิศขวาและทิศหากล้องของจุดที่ชิ้นนี้เป็นตัวหลัก (กล้องตั้งตรงตามแกน y แบบ lookAt) */
function cameraAxes(piece: PieceName) {
  const toCamera = new Vector3(...stationPoses[pieceStation(piece)].direction).normalize();
  const right = new Vector3(0, 1, 0).cross(toCamera).normalize();
  const up = toCamera.clone().cross(right);
  return { toCamera, right, up };
}

/** จุดยอดทุกจุดใต้ node อยู่ในกรอบกล้อง (ขยายตาม margin) ของจุดที่ชิ้นนี้เป็นตัวหลักไหม */
function insideFrame(node: Object3D, piece: PieceName, margin: number) {
  const pose = stationPoses[pieceStation(piece)];
  const camera = cameraAxes(piece);
  const target = new Vector3(...pose.target);
  return trianglesOf(node)
    .flat()
    .every(({ position }) => {
      const offset = position.clone().sub(target);
      return (
        Math.abs(offset.dot(camera.right)) <= pose.halfWidth * margin + 1e-6 &&
        Math.abs(offset.dot(camera.up)) <= pose.halfHeight * margin + 1e-6
      );
    });
}

function checkSurface(node: Object3D, name: SurfaceName): [ModelRule, string] | null {
  const triangles = trianglesOf(node);
  const corners = triangles.flat();
  if (corners.length === 0 || corners.some((corner) => !corner.uv)) return ['surface-uv', 'ไม่มีพิกัด texture'];

  const us = corners.map((corner) => corner.uv!.x);
  const vs = corners.map((corner) => corner.uv!.y);
  const covers = (values: number[]) =>
    values.some((value) => value <= 0.01) &&
    values.some((value) => value >= 0.99) &&
    values.every((value) => value >= -0.001 && value <= 1.001);
  if (!covers(us) || !covers(vs)) return ['surface-uv', 'พิกัด texture ต้องเต็มช่วง 0–1 พอดี'];

  const axes = triangles.map(imageAxes).find((found) => found !== null);
  if (!axes) return ['surface-uv', 'พิกัด texture ซ้อนกันจนไม่เป็นภาพ'];

  const origin = triangles[0][0].position;
  const plane = axes.right.clone().cross(axes.down).normalize();
  const span = Math.max(axes.right.length(), axes.down.length());
  if (corners.some((corner) => Math.abs(corner.position.clone().sub(origin).dot(plane)) > span * 0.01)) {
    return ['surface-not-flat', 'พื้นผิวภาพต้องเป็นแผ่นเรียบ'];
  }

  // ภาพหันเข้าหากล้องเมื่อ ขวา × ขึ้น (= ลง × ขวา) ชี้มาที่กล้อง
  const camera = cameraAxes(surfaces[name].piece);
  const facing = axes.down.clone().cross(axes.right);
  if (facing.dot(camera.toCamera) <= 0) return ['surface-flipped', 'ภาพกลับซ้ายขวาหรือหันหนีกล้อง'];
  if (axes.right.dot(camera.right) <= 0) return ['surface-flipped', 'ภาพกลับหัว'];
  if (axes.normal.dot(camera.toCamera) <= 0) return ['surface-flipped', 'ด้านหน้าของ mesh หันหนีกล้อง'];

  const [width, height] = surfaces[name].size;
  const aspect = axes.right.length() / axes.down.length();
  if (Math.abs(aspect / (width / height) - 1) > aspectTolerance) {
    return ['surface-aspect', `สัดส่วน ${aspect.toFixed(3)} แต่ต้องประมาณ ${(width / height).toFixed(3)}`];
  }
  if (!insideFrame(node, surfaces[name].piece, 1)) return ['out-of-frame', 'ภาพล้นกรอบกล้องของจุด'];
  return null;
}

/** ตรวจทั้งไฟล์ ทุกชิ้นตามข้อตกลงต้องมีครบ */
export async function checkModel(glb: ArrayBuffer): Promise<ModelProblem[]> {
  const problems: ModelProblem[] = [];
  const report = (rule: ModelRule, subject: string, detail: string) => problems.push({ rule, subject, detail });

  const json = readJson(glb);
  if (!json) {
    report('not-glb', 'file', 'ไม่ใช่ไฟล์ GLB (glTF 2.0 แบบ binary)');
    return problems;
  }
  if (glb.byteLength > modelBudget.bytes) {
    report('file-size', 'file', `ไฟล์ ${glb.byteLength} ไบต์ เกินงบ ${modelBudget.bytes} ไบต์`);
  }
  const uris = [...(json.buffers ?? []), ...(json.images ?? [])].flatMap(({ uri }) => (uri ? [uri] : []));
  if (uris.some((uri) => !uri.startsWith('data:'))) report('external-uri', 'file', `อ้างไฟล์ภายนอก: ${uris.join(', ')}`);
  if (json.images?.length || json.textures?.length) report('texture', 'file', 'มีภาพ texture ในโมเดล');
  for (const extension of json.extensionsUsed ?? []) {
    if (!allowedExtensions.includes(extension)) report('extension', extension, 'ไม่อยู่ในข้อตกลง (อาจต้องใช้ตัวถอดรหัสเพิ่ม)');
  }
  // ไฟล์ที่ต้องพึ่งของภายนอก loader จะพยายามโหลดหรือเปิดไม่ได้ ตรวจต่อไม่ได้ความ
  if (problems.some(({ rule }) => rule !== 'file-size')) return problems;

  let scene: Object3D;
  try {
    scene = await parseGlb(glb);
  } catch (error) {
    report('not-glb', 'file', `เปิดไฟล์ไม่ได้: ${String(error)}`);
    return problems;
  }
  scene.updateMatrixWorld(true);

  let triangles = 0;
  scene.traverse((object) => {
    if (object instanceof Mesh) {
      const geometry = object.geometry;
      triangles += (geometry.index ? geometry.index.count : geometry.attributes.position.count) / 3;
    }
  });
  if (triangles > modelBudget.triangles) {
    report('triangles', 'file', `${triangles} สามเหลี่ยม เกินงบ ${modelBudget.triangles}`);
  }

  for (const piece of pieceNames) {
    const pieceNode = scene.getObjectByName(piece);
    if (!pieceNode) report('missing-node', piece, 'ไม่มี node ชื่อนี้ในไฟล์');
    else if (!insideFrame(pieceNode, piece, pieceFrameMargin)) {
      report('out-of-frame', piece, `ขนาดหรือตำแหน่งล้นกรอบกล้องของจุด ${pieceStation(piece)}`);
    }
    for (const name of surfacesOf(piece)) {
      const surfaceNode = scene.getObjectByName(name);
      if (!surfaceNode) {
        report('missing-node', name, 'ไม่มี node ชื่อนี้ในไฟล์');
        continue;
      }
      const problem = checkSurface(surfaceNode, name);
      if (problem) report(problem[0], name, problem[1]);
    }
  }

  return problems;
}
