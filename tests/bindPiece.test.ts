import { Box3, Mesh, MeshStandardMaterial, Vector3, type Object3D } from 'three';
import { describe, expect, it } from 'vitest';
import { bindDesk, bindPiece } from '../src/world/model/bindPiece.ts';
import { pieceNames } from '../src/world/model/pieces.ts';
import { buildGlb, parseGlb } from './support/glb.ts';
import { deskNodes } from './support/desk.ts';

/** กล่องล้อมรอบของ mesh นั้นอย่างเดียว (ไม่รวมลูก) ในพิกัดโลกของต้นไม้ที่มันอยู่ */
function ownBox(object: Object3D) {
  object.updateWorldMatrix(true, false);
  const mesh = object as Mesh;
  mesh.geometry.computeBoundingBox();
  return mesh.geometry.boundingBox!.clone().applyMatrix4(mesh.matrixWorld);
}

const shifted = (box: Box3, by: [number, number, number]) => box.clone().translate(new Vector3(...by));

function expectSameBox(actual: Box3, expected: Box3) {
  for (const key of ['min', 'max'] as const) {
    expect(actual[key].x).toBeCloseTo(expected[key].x);
    expect(actual[key].y).toBeCloseTo(expected[key].y);
    expect(actual[key].z).toBeCloseTo(expected[key].z);
  }
}

describe('bindPiece (model node to scene piece)', () => {
  it('keeps a rotated piece and its screen exactly where the model put them', async () => {
    const scene = await parseGlb(buildGlb(deskNodes()));
    const piece = bindPiece(scene, 'phone')!;

    expect(piece.position[0]).toBeCloseTo(-1.55);
    expect(piece.position[2]).toBeCloseTo(1.45);
    expectSameBox(shifted(ownBox(piece.body), piece.position), ownBox(scene.getObjectByName('phone')!));
    expectSameBox(
      shifted(ownBox(piece.surfaces['phone-screen']!), piece.position),
      ownBox(scene.getObjectByName('phone-screen')!),
    );
  });

  it('takes picture surfaces out of the body so the web can show its own images', async () => {
    const scene = await parseGlb(buildGlb(deskNodes()));
    const piece = bindPiece(scene, 'computer')!;
    expect(piece.body.getObjectByName('computer-screen')).toBeUndefined();
    expect(piece.body.getObjectByName('computer-keyboard')).toBeDefined();
    expect(Object.keys(piece.surfaces)).toEqual(['computer-screen']);
  });

  it('gives every part the clay finish in the colour from the model', async () => {
    const scene = await parseGlb(buildGlb(deskNodes()));
    const piece = bindPiece(scene, 'computer')!;
    const materials: MeshStandardMaterial[] = [];
    piece.body.traverse((object) => {
      if (object instanceof Mesh) materials.push(object.material);
    });
    expect(materials).toHaveLength(3);
    for (const material of materials) {
      expect(material).toBeInstanceOf(MeshStandardMaterial);
      expect(material.roughness).toBe(0.92);
      expect(material.metalness).toBe(0);
    }
    // สีตัวจอในโมเดลสังเคราะห์ (baseColorFactor แบบ linear)
    expect(materials[0].color.toArray()).toEqual([0.72, 0.82, 1].map((value) => expect.closeTo(value, 5)));
  });

  it('leaves the loaded model untouched, so binding again gives the same result', async () => {
    const scene = await parseGlb(buildGlb(deskNodes()));
    bindPiece(scene, 'computer');
    expect(scene.getObjectByName('computer-screen')).toBeDefined();
    expect(Object.keys(bindPiece(scene, 'computer')!.surfaces)).toEqual(['computer-screen']);
  });

  it('returns nothing for a piece missing from the file', async () => {
    const scene = await parseGlb(buildGlb(deskNodes().filter((node) => node.name !== 'cloud')));
    expect(bindPiece(scene, 'cloud')).toBeNull();
  });

  // ทุกการผูกใช้วัสดุผิวดินปั้นชุดเดียวกันต่อโมเดลที่โหลด จึงไม่มีวัสดุให้คืนเมื่อชิ้นหายจากฉาก
  it('shares the clay materials between binds of the same model', async () => {
    const scene = await parseGlb(buildGlb(deskNodes()));
    const materialsOf = (root: Object3D) => {
      const found: unknown[] = [];
      root.traverse((object) => {
        if (object instanceof Mesh) found.push(object.material);
      });
      return found;
    };
    const first = materialsOf(bindPiece(scene, 'computer')!.body);
    const second = materialsOf(bindPiece(scene, 'computer')!.body);
    expect(second).toHaveLength(first.length);
    second.forEach((material, index) => expect(material).toBe(first[index]));
  });
});

describe('bindDesk (whole model to scene pieces)', () => {
  it('binds every piece in the contract', async () => {
    const desk = bindDesk(await parseGlb(buildGlb(deskNodes())));
    expect(Object.keys(desk).sort()).toEqual([...pieceNames].sort());
  });

  it('refuses a model missing any piece, so the scene falls back to the placeholders', async () => {
    const scene = await parseGlb(buildGlb(deskNodes().filter((node) => node.name !== 'cloud')));
    expect(() => bindDesk(scene)).toThrow(/cloud/);
  });
});
