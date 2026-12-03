import { describe, expect, it } from 'vitest';
import { checkModel } from '../src/world/model/checkModel.ts';
import { buildGlb, exportedGlb, plane, type MeshSpec } from './support/glb.ts';
import { deskNodes, findNode } from './support/desk.ts';

const rulesOf = (problems: { rule: string; subject: string }[]) => problems.map(({ rule, subject }) => `${rule}:${subject}`);

describe('checkModel (model file contract)', () => {
  it('accepts a desk shaped like the current placeholders', async () => {
    expect(await checkModel(buildGlb(deskNodes()))).toEqual([]);
  });

  it('reports pieces and picture surfaces missing from the file', async () => {
    const nodes = deskNodes().filter((node) => node.name !== 'phone');
    findNode(nodes, 'computer').children = [];
    const problems = await checkModel(buildGlb(nodes));
    expect(rulesOf(problems)).toEqual(['missing-node:computer-screen', 'missing-node:phone', 'missing-node:phone-screen']);
  });
});

describe('checkModel picture surfaces', () => {
  const withScreen = async (screen: MeshSpec) => {
    const nodes = deskNodes();
    findNode(nodes, 'computer-screen').mesh = screen;
    return rulesOf(await checkModel(buildGlb(nodes)));
  };

  it('needs texture coordinates covering the whole 0–1 range', async () => {
    expect(await withScreen(plane(2.3, 1.42, [0, 1.45, 0.236], { uvScale: 0.5 }))).toEqual(['surface-uv:computer-screen']);
    const noUv = plane(2.3, 1.42, [0, 1.45, 0.236]);
    delete noUv.uvs;
    expect(await withScreen(noUv)).toEqual(['surface-uv:computer-screen']);
  });

  it('rejects images that would show mirrored or upside down', async () => {
    expect(await withScreen(plane(2.3, 1.42, [0, 1.45, 0.236], { mirror: true }))).toEqual(['surface-flipped:computer-screen']);
    expect(await withScreen(plane(2.3, 1.42, [0, 1.45, 0.236], { upsideDown: true }))).toEqual([
      'surface-flipped:computer-screen',
    ]);
  });

  it('rejects a screen whose shape would stretch the picture', async () => {
    expect(await withScreen(plane(2.3, 1.0, [0, 1.45, 0.236]))).toEqual(['surface-aspect:computer-screen']);
    // คลาดเล็กน้อยจากการปั้นยังรับได้
    expect(await withScreen(plane(2.32, 1.42, [0, 1.45, 0.236]))).toEqual([]);
  });

  it('matches each certificate frame to its own certificate', async () => {
    const nodes = deskNodes();
    findNode(nodes, 'frame-internship-picture').mesh = plane(0.9, 0.9, [0, 0.52, 0.056]);
    const problems = await checkModel(buildGlb(nodes));
    expect(rulesOf(problems)).toEqual(['surface-aspect:frame-internship-picture']);
  });

  it('needs a flat surface', async () => {
    const bent = plane(2.3, 1.42, [0, 1.45, 0.236]);
    bent.positions[2] += 0.3;
    expect(await withScreen(bent)).toEqual(['surface-not-flat:computer-screen']);
  });
});

describe('checkModel station framing', () => {
  it('rejects a piece exported at the wrong scale for its station camera', async () => {
    const nodes = deskNodes();
    findNode(nodes, 'rack').scale = [3, 3, 3];
    expect(rulesOf(await checkModel(buildGlb(nodes)))).toEqual(['out-of-frame:rack']);
  });

  it('rejects a piece left away from its place on the desk', async () => {
    const nodes = deskNodes();
    findNode(nodes, 'notebook').translation = [0, 0, 0];
    expect(rulesOf(await checkModel(buildGlb(nodes)))).toEqual(['out-of-frame:notebook']);
  });

  it('needs the whole picture inside the station frame', async () => {
    const nodes = deskNodes();
    // จอยกสูงจนขอบบนเลยกรอบ แต่ทั้งชิ้นยังไม่เลยขอบเผื่อ
    findNode(nodes, 'computer-screen').translation = [0, 0.5, 0];
    expect(rulesOf(await checkModel(buildGlb(nodes)))).toEqual(['out-of-frame:computer-screen']);
  });
});

describe('checkModel file budget and portability', () => {
  it('keeps the file within 1 MB', async () => {
    const problems = await checkModel(buildGlb(deskNodes(), { padding: 1_000_000 }));
    expect(rulesOf(problems)).toEqual(['file-size:file']);
  });

  it('keeps the whole file within 100,000 triangles', async () => {
    // สามเหลี่ยมเดิมซ้ำกัน ไฟล์จึงเล็กพอจะไม่ติดงบขนาด
    const clutter: MeshSpec = { positions: [0, 0, 0, 0, 0.01, 0, 0.01, 0, 0], indices: Array(100_001).fill([0, 1, 2]).flat() };
    const nodes = [...deskNodes(), { name: 'clutter', mesh: clutter }];
    expect(rulesOf(await checkModel(buildGlb(nodes)))).toEqual(['triangles:file']);
  });

  it('rejects files that point at other files', async () => {
    const problems = await checkModel(buildGlb(deskNodes(), { externalBuffers: ['desk.bin'] }));
    expect(rulesOf(problems)).toEqual(['external-uri:file']);
  });

  it('rejects textures baked into the model, since the web adds pictures itself', async () => {
    const pixel = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
    const problems = await checkModel(buildGlb(deskNodes(), { images: [{ uri: pixel }] }));
    expect(rulesOf(problems)).toEqual(['texture:file']);
  });

  it.each(['KHR_draco_mesh_compression', 'EXT_meshopt_compression', 'KHR_texture_basisu'])(
    'rejects %s, which needs a decoder the web does not ship',
    async (extension) => {
      const glb = buildGlb(deskNodes(), { extensionsUsed: [extension], extensionsRequired: [extension] });
      expect(rulesOf(await checkModel(glb))).toEqual([`extension:${extension}`]);
    },
  );

  // ไฟล์ที่ส่งออกจาก Blender ตอนนี้ไม่ใช้ extension เลย ของใหม่ต้องเพิ่มในข้อตกลงอย่างตั้งใจ
  it.each(['KHR_materials_specular', 'KHR_mesh_quantization'])(
    'rejects %s, which the current export does not use, even though three.js opens it',
    async (extension) => {
      const glb = buildGlb(deskNodes(), { extensionsUsed: [extension] });
      expect(rulesOf(await checkModel(glb))).toEqual([`extension:${extension}`]);
    },
  );

  it('reports a file that is not a GLB', async () => {
    const problems = await checkModel(new TextEncoder().encode('not a model').buffer);
    expect(rulesOf(problems)).toEqual(['not-glb:file']);
  });
});

describe('exported desk model (public/models/desk.glb)', () => {
  // จบเฟส 3: ทุกชิ้นตามข้อตกลงมาจากโมเดลแล้ว รูปทรงชั่วคราวเหลือไว้แค่ตอนโหลดหรือโหลดไม่สำเร็จ
  it('meets the contract for every piece, within the file budget', async () => {
    expect(await checkModel(exportedGlb())).toEqual([]);
  });
});
