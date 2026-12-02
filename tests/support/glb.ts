/** ไฟล์ GLB ในเทสต์: โมเดลจริงที่เว็บโหลด และ GLB ขนาดเล็กที่สร้างขึ้นให้ผิดข้อตกลงทีละข้อ */
import { existsSync, readFileSync } from 'node:fs';
import type { Object3D } from 'three';
import { parseGlb } from '../../src/world/model/checkModel.ts';
import { modelUrl } from '../../src/world/model/pieces.ts';

export { parseGlb };

const exportedFile = new URL(`../../public${modelUrl}`, import.meta.url);

/** ไบต์ของโมเดลจริง (public/models/desk.glb) */
export function exportedGlb(): ArrayBuffer {
  if (!existsSync(exportedFile)) throw new Error(`ไม่มีไฟล์โมเดล public${modelUrl} (ส่งออกจาก models/desk.blend)`);
  const bytes = readFileSync(exportedFile);
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
}

let exportedScene: Promise<Object3D> | undefined;

/** ฉากของโมเดลจริง เปิดครั้งเดียวต่อไฟล์เทสต์แล้วใช้ร่วมกัน เทสต์จึงห้ามแก้ฉากนี้ */
export function exportedModel() {
  exportedScene ??= parseGlb(exportedGlb()).then((scene) => {
    scene.updateMatrixWorld(true);
    return scene;
  });
  return exportedScene;
}

type Vec3 = [number, number, number];

export interface MeshSpec {
  positions: number[];
  uvs?: number[];
  indices?: number[];
  color?: Vec3;
}

export interface NodeSpec {
  name: string;
  translation?: Vec3;
  /** quaternion [x, y, z, w] */
  rotation?: [number, number, number, number];
  scale?: Vec3;
  mesh?: MeshSpec;
  children?: NodeSpec[];
}

export interface GlbOptions {
  extensionsUsed?: string[];
  extensionsRequired?: string[];
  /** ภาพที่ฝังมาในไฟล์ (ข้อตกลงห้าม) */
  images?: { uri?: string; mimeType?: string }[];
  /** buffer เพิ่มที่อ้างไฟล์ภายนอก */
  externalBuffers?: string[];
  /** เติมข้อมูลเปล่าให้ไฟล์ใหญ่ขึ้น (ไบต์) */
  padding?: number;
}

/** กล่องตามขนาดและจุดกึ่งกลาง */
export function box(size: Vec3, center: Vec3 = [0, 0, 0], color?: Vec3): MeshSpec {
  const [hx, hy, hz] = size.map((value) => value / 2);
  const [cx, cy, cz] = center;
  const positions: number[] = [];
  for (const x of [-hx, hx]) for (const y of [-hy, hy]) for (const z of [-hz, hz]) positions.push(cx + x, cy + y, cz + z);
  // มุมที่ i: x = bit 2, y = bit 1, z = bit 0
  const faces = [
    [0, 1, 3, 2],
    [4, 6, 7, 5],
    [0, 4, 5, 1],
    [2, 3, 7, 6],
    [0, 2, 6, 4],
    [1, 5, 7, 3],
  ];
  const indices = faces.flatMap(([a, b, c, d]) => [a, b, c, a, c, d]);
  return { positions, indices, color };
}

/**
 * แผ่นภาพบนระนาบ XY หันไปทาง +Z ตามแบบ glTF: uv (0, 0) คือมุมซ้ายบนของภาพ
 * mirror กลับภาพซ้ายขวา, upsideDown หมุนภาพกลับหัว, uvScale ใช้พิกัด texture ไม่เต็มช่วง
 */
export function plane(
  width: number,
  height: number,
  center: Vec3 = [0, 0, 0],
  { mirror = false, upsideDown = false, uvScale = 1 } = {},
): MeshSpec {
  const [cx, cy, cz] = center;
  const corners: [number, number, number, number][] = [
    // x, y, u, v
    [-width / 2, height / 2, 0, 0],
    [width / 2, height / 2, 1, 0],
    [width / 2, -height / 2, 1, 1],
    [-width / 2, -height / 2, 0, 1],
  ];
  const positions = corners.flatMap(([x, y]) => [cx + x, cy + y, cz]);
  const uvs = corners.flatMap(([, , u, v]) => {
    const mu = mirror ? 1 - u : u;
    const [fu, fv] = upsideDown ? [1 - mu, 1 - v] : [mu, v];
    return [fu * uvScale, fv * uvScale];
  });
  return { positions, uvs, indices: [0, 3, 2, 0, 2, 1] };
}

const align4 = (value: number) => Math.ceil(value / 4) * 4;

export function buildGlb(nodes: NodeSpec[], options: GlbOptions = {}): ArrayBuffer {
  const chunks: Uint8Array[] = [];
  let offset = 0;
  const json: Record<string, unknown> & Record<'scenes' | 'nodes' | 'meshes' | 'materials' | 'accessors' | 'bufferViews' | 'buffers', unknown[]> = {
    asset: { version: '2.0', generator: 'portfolio tests' },
    scene: 0,
    scenes: [{ nodes: [] as number[] }],
    nodes: [],
    meshes: [],
    materials: [],
    accessors: [],
    bufferViews: [],
    buffers: [],
  };

  const addView = (data: Float32Array | Uint16Array | Uint32Array, target: number) => {
    const bytes = new Uint8Array(data.buffer.slice(0));
    chunks.push(bytes);
    const padded = align4(bytes.byteLength);
    if (padded > bytes.byteLength) chunks.push(new Uint8Array(padded - bytes.byteLength));
    json.bufferViews.push({ buffer: 0, byteOffset: offset, byteLength: bytes.byteLength, target });
    offset += padded;
    return json.bufferViews.length - 1;
  };

  const addAccessor = (values: number[], type: 'VEC3' | 'VEC2' | 'SCALAR') => {
    const size = { VEC3: 3, VEC2: 2, SCALAR: 1 }[type];
    const isIndex = type === 'SCALAR';
    const short = isIndex && values.every((value) => value < 65536);
    const data = isIndex ? (short ? new Uint16Array(values) : new Uint32Array(values)) : new Float32Array(values);
    const view = addView(data, isIndex ? 34963 : 34962);
    const accessor: Record<string, unknown> = {
      bufferView: view,
      componentType: isIndex ? (short ? 5123 : 5125) : 5126,
      count: values.length / size,
      type,
    };
    if (type === 'VEC3') {
      const axis = (index: number) => values.filter((_, i) => i % 3 === index);
      accessor.min = [0, 1, 2].map((index) => axis(index).reduce((a, b) => Math.min(a, b)));
      accessor.max = [0, 1, 2].map((index) => axis(index).reduce((a, b) => Math.max(a, b)));
    }
    json.accessors.push(accessor);
    return json.accessors.length - 1;
  };

  const addMesh = (mesh: MeshSpec) => {
    json.materials.push({ pbrMetallicRoughness: { baseColorFactor: [...(mesh.color ?? [1, 1, 1]), 1] } });
    const attributes: Record<string, number> = { POSITION: addAccessor(mesh.positions, 'VEC3') };
    if (mesh.uvs) attributes.TEXCOORD_0 = addAccessor(mesh.uvs, 'VEC2');
    const primitive: Record<string, unknown> = { attributes, material: json.materials.length - 1 };
    if (mesh.indices) primitive.indices = addAccessor(mesh.indices, 'SCALAR');
    json.meshes.push({ primitives: [primitive] });
    return json.meshes.length - 1;
  };

  const addNode = (spec: NodeSpec): number => {
    const node: Record<string, unknown> = { name: spec.name };
    if (spec.translation) node.translation = spec.translation;
    if (spec.rotation) node.rotation = spec.rotation;
    if (spec.scale) node.scale = spec.scale;
    if (spec.mesh) node.mesh = addMesh(spec.mesh);
    const index = json.nodes.length;
    json.nodes.push(node);
    if (spec.children?.length) node.children = spec.children.map(addNode);
    return index;
  };

  (json.scenes[0] as { nodes: number[] }).nodes = nodes.map(addNode);

  if (options.padding) {
    chunks.push(new Uint8Array(align4(options.padding)));
    offset += align4(options.padding);
  }
  json.buffers.push({ byteLength: offset });
  for (const uri of options.externalBuffers ?? []) json.buffers.push({ uri, byteLength: 4 });
  if (options.images) json.images = options.images;
  if (options.extensionsUsed) json.extensionsUsed = options.extensionsUsed;
  if (options.extensionsRequired) json.extensionsRequired = options.extensionsRequired;
  for (const key of ['meshes', 'materials', 'accessors', 'bufferViews'] as const) {
    if (json[key].length === 0) delete json[key];
  }

  const jsonText = new TextEncoder().encode(JSON.stringify(json));
  const jsonLength = align4(jsonText.byteLength);
  const binLength = offset;
  const total = 12 + 8 + jsonLength + (binLength ? 8 + binLength : 0);

  const out = new Uint8Array(total);
  const view = new DataView(out.buffer);
  view.setUint32(0, 0x46546c67, true); // 'glTF'
  view.setUint32(4, 2, true);
  view.setUint32(8, total, true);
  view.setUint32(12, jsonLength, true);
  view.setUint32(16, 0x4e4f534a, true); // 'JSON'
  out.set(jsonText, 20);
  out.fill(0x20, 20 + jsonText.byteLength, 20 + jsonLength);
  if (binLength) {
    let at = 20 + jsonLength;
    view.setUint32(at, binLength, true);
    view.setUint32(at + 4, 0x004e4942, true); // 'BIN'
    at += 8;
    for (const chunk of chunks) {
      out.set(chunk, at);
      at += chunk.byteLength;
    }
  }
  return out.buffer;
}
