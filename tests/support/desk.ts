/** โต๊ะสังเคราะห์ที่ขนาดและตำแหน่งเหมือนรูปทรงชั่วคราว ใช้เป็นโมเดลที่ถูกข้อตกลง */
import { competition, jobs } from '../../src/content/portfolio.ts';
import { box, plane, type NodeSpec } from './glb.ts';

const turnY = (angle: number): [number, number, number, number] => [0, Math.sin(angle / 2), 0, Math.cos(angle / 2)];

function frame(name: string, certificate: { width: number; height: number }, at: [number, number, number], turn: number): NodeSpec {
  const width = 0.9;
  const height = (width * certificate.height) / certificate.width;
  return {
    name,
    translation: at,
    rotation: turnY(turn),
    mesh: box([width + 0.14, height + 0.14, 0.1], [0, height / 2 + 0.07, 0], [1, 1, 1]),
    children: [{ name: `${name}-picture`, mesh: plane(width, height, [0, height / 2 + 0.07, 0.056]) }],
  };
}

export function deskNodes(): NodeSpec[] {
  const internship = jobs.find((job) => job.certificate)!.certificate!;
  return [
    {
      name: 'desk',
      mesh: box([10, 0.36, 4.6], [0.1, -0.18, 0.1], [0.97, 0.98, 0.99]),
      children: [{ name: 'desk-base', mesh: box([9.4, 0.22, 4], [0.1, -0.46, 0.1]) }],
    },
    {
      name: 'computer',
      translation: [0, 0, -0.6],
      mesh: box([2.6, 1.76, 0.42], [0, 1.43, 0], [0.72, 0.82, 1]),
      children: [
        { name: 'computer-screen', mesh: plane(2.3, 1.42, [0, 1.45, 0.236]) },
        { name: 'computer-keyboard', mesh: box([1.9, 0.12, 0.66], [-0.1, 0.06, 1.15]) },
        { name: 'computer-mouse', mesh: box([0.32, 0.14, 0.48], [1.3, 0.07, 1.15]) },
      ],
    },
    {
      name: 'notebook',
      translation: [-2.9, 0, 0.7],
      rotation: turnY(0.22),
      mesh: box([1.72, 0.18, 1.42], [0, 0.09, 0]),
      children: [{ name: 'notebook-pen', mesh: box([0.11, 0.11, 1.05], [1.02, 0.07, 0.08]) }],
    },
    { name: 'rack', translation: [3.15, 0, -0.9], mesh: box([1.3, 2.15, 0.9], [0, 1.08, 0]) },
    frame('frame-competition', competition.certificate, [1.95, 0, -0.2], 0.2),
    frame('frame-internship', internship, [4.25, 0, -0.15], -0.28),
    {
      name: 'phone',
      translation: [-1.55, 0, 1.45],
      rotation: turnY(0.12),
      mesh: box([0.62, 1.08, 0.1], [0, 0.62, 0]),
      children: [{ name: 'phone-screen', mesh: plane(0.54, 0.98, [0, 0.62, 0.056]) }],
    },
    { name: 'cloud', translation: [-2.7, 2.9, -0.9], mesh: box([1.6, 0.9, 0.9]) },
  ];
}

/** หา node ตามชื่อ (ทั้งต้นไม้) เพื่อแก้ให้ผิดข้อตกลงในเทสต์ */
export function findNode(nodes: NodeSpec[], name: string): NodeSpec {
  for (const node of nodes) {
    if (node.name === name) return node;
    const found = node.children && findNodeOrNull(node.children, name);
    if (found) return found;
  }
  throw new Error(`no node ${name}`);
}

function findNodeOrNull(nodes: NodeSpec[], name: string): NodeSpec | null {
  try {
    return findNode(nodes, name);
  } catch {
    return null;
  }
}
