export type Mode = 'world' | 'quick';

interface Conditions {
  canRender3D: boolean;
  prefersReducedMotion: boolean;
  /** โหมดที่คนดูเคยเลือกเอง */
  stored: string | null;
}

export function resolveMode({ canRender3D, prefersReducedMotion, stored }: Conditions): Mode {
  if (!canRender3D) return 'quick';
  if (stored === 'world' || stored === 'quick') return stored;
  return prefersReducedMotion ? 'quick' : 'world';
}
