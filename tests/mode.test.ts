import { describe, expect, it } from 'vitest';
import { resolveMode } from '../src/mode/resolveMode.ts';

const capable = { canRender3D: true, prefersReducedMotion: false, stored: null };

describe('resolveMode', () => {
  it('opens the 3D world on a capable device', () => {
    expect(resolveMode(capable)).toBe('world');
  });

  it('always uses quick read when the device cannot render 3D', () => {
    expect(resolveMode({ ...capable, canRender3D: false })).toBe('quick');
    expect(resolveMode({ ...capable, canRender3D: false, stored: 'world' })).toBe('quick');
  });

  it('starts in quick read when the visitor prefers reduced motion', () => {
    expect(resolveMode({ ...capable, prefersReducedMotion: true })).toBe('quick');
  });

  it('respects an explicit earlier choice, including 3D with reduced motion', () => {
    expect(resolveMode({ ...capable, stored: 'quick' })).toBe('quick');
    expect(resolveMode({ ...capable, prefersReducedMotion: true, stored: 'world' })).toBe('world');
  });

  it('ignores an unknown stored value', () => {
    expect(resolveMode({ ...capable, stored: 'vr' })).toBe('world');
  });
});
