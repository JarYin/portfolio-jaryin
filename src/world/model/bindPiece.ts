/** แปลง node จากโมเดลเป็นชิ้นในฉาก: ผิวดินปั้นสีตามโมเดล และพื้นผิวภาพแยกออกมาให้เว็บใส่ภาพเอง */
import { Color, Matrix4, Mesh, MeshStandardMaterial, Quaternion, Vector3, type Material, type Object3D } from 'three';
import type { Vector } from '../poses.ts';
import { clayFinish } from '../scene/palette.ts';
import { pieceNames, surfacesOf, type PieceName, type SurfaceName } from './pieces.ts';

export interface BoundPiece {
  /** ตำแหน่งของ node ในโลก ใช้เป็นจุดวางและจุดขยายเมื่อชี้ */
  position: Vector;
  /** ตัววัตถุที่หมุนและย่อขยายตามโมเดลแล้ว วางเทียบกับ position */
  body: Object3D;
  /** พื้นผิวภาพ วางเทียบกับ position เหมือนกัน */
  surfaces: Partial<Record<SurfaceName, Mesh>>;
}

/**
 * วัสดุผิวดินปั้นหนึ่งชุดต่อวัสดุในโมเดลที่โหลด ใช้ร่วมกันทุกครั้งที่ผูก
 * จึงอยู่นานเท่าโมเดล (loader เก็บไว้ทั้งแอป) เหมือน geometry ไม่มีวัสดุให้คืนเมื่อชิ้นหายจากฉาก
 * และ StrictMode ที่เรียกผูกซ้ำก็ไม่สร้างวัสดุเพิ่ม
 */
const clayOf = new WeakMap<Material, MeshStandardMaterial>();

function toClay(material: Material) {
  let clay = clayOf.get(material);
  if (!clay) {
    clay = new MeshStandardMaterial({
      color: 'color' in material && material.color instanceof Color ? material.color : '#ffffff',
      ...clayFinish,
    });
    clayOf.set(material, clay);
  }
  return clay;
}

function firstMesh(object: Object3D) {
  let found: Mesh | null = null;
  object.traverse((child) => {
    if (!found && child instanceof Mesh) found = child;
  });
  return found as Mesh | null;
}

/** ไม่แก้โมเดลที่โหลดมา (loader เก็บไว้ใช้ซ้ำ) สร้างชิ้นใหม่ทุกครั้ง แต่ใช้ geometry และวัสดุร่วมกัน */
export function bindPiece(scene: Object3D, name: PieceName): BoundPiece | null {
  const node = scene.getObjectByName(name);
  if (!node) return null;
  node.updateWorldMatrix(true, true);

  const position = new Vector3();
  const quaternion = new Quaternion();
  const scale = new Vector3();
  node.matrixWorld.decompose(position, quaternion, scale);
  const toPiece = new Matrix4().makeTranslation(position.clone().negate());

  const surfaces: BoundPiece['surfaces'] = {};
  for (const surfaceName of surfacesOf(name)) {
    const original = node.getObjectByName(surfaceName);
    const mesh = original && firstMesh(original);
    if (!mesh) continue;
    const placed = new Mesh(mesh.geometry);
    placed.name = surfaceName;
    new Matrix4().multiplyMatrices(toPiece, mesh.matrixWorld).decompose(placed.position, placed.quaternion, placed.scale);
    surfaces[surfaceName] = placed;
  }

  const body = node.clone();
  for (const surfaceName of surfacesOf(name)) body.getObjectByName(surfaceName)?.removeFromParent();
  body.position.set(0, 0, 0);
  body.quaternion.copy(quaternion);
  body.scale.copy(scale);
  body.traverse((object) => {
    if (object instanceof Mesh) {
      object.material = Array.isArray(object.material) ? object.material.map(toClay) : toClay(object.material);
    }
  });

  return { position: position.toArray(), body, surfaces };
}

/**
 * ผูกทุกชิ้นตามข้อตกลง โมเดลขาดชิ้นไหนถือว่าโหลดไม่สำเร็จ (โยน error)
 * ฉากจึงกลับไปใช้รูปทรงชั่วคราวทั้งชุด ไม่ผสมโมเดลกับรูปทรงชั่วคราว
 */
export function bindDesk(scene: Object3D): Record<PieceName, BoundPiece> {
  const missing = pieceNames.filter((name) => !scene.getObjectByName(name));
  if (missing.length > 0) throw new Error(`โมเดลโต๊ะทำงานไม่มีชิ้น: ${missing.join(', ')}`);
  return Object.fromEntries(pieceNames.map((name) => [name, bindPiece(scene, name)!])) as Record<PieceName, BoundPiece>;
}
