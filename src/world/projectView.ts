import type { Project } from '../content/types.ts';

export type ProjectFilter = 'all' | 'weather';

export const visibleProjects = (projects: Project[], filter: ProjectFilter) =>
  filter === 'all' ? projects : projects.filter((project) => project.topic === filter);

export const wrapIndex = (index: number, length: number) => ((index % length) + length) % length;

/** ปัดซ้าย = ถัดไป (1), ปัดขวา = ก่อนหน้า (-1), อื่นๆ = ไม่เปลี่ยน (0) */
export function swipeStep(dx: number, dy: number) {
  if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy)) return 0;
  return dx < 0 ? 1 : -1;
}
