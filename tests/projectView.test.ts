import { describe, expect, it } from 'vitest';
import { projects } from '../src/content/portfolio.ts';
import { coverCrop } from '../src/world/coverCrop.ts';
import { swipeStep, visibleProjects, wrapIndex } from '../src/world/projectView.ts';

describe('project browsing', () => {
  it('shows all projects, or only the two weather ones when reached through the cloud', () => {
    expect(visibleProjects(projects, 'all')).toHaveLength(5);
    expect(visibleProjects(projects, 'weather').map((project) => project.id)).toEqual([
      'weather-station',
      'weather-hub',
    ]);
  });

  it('wraps around at both ends', () => {
    expect(wrapIndex(5, 5)).toBe(0);
    expect(wrapIndex(-1, 5)).toBe(4);
    expect(wrapIndex(2, 5)).toBe(2);
  });

  it('treats a mostly horizontal swipe as a project change', () => {
    expect(swipeStep(-80, 10)).toBe(1);
    expect(swipeStep(80, -10)).toBe(-1);
  });

  it('leaves short or vertical gestures to page scrolling', () => {
    expect(swipeStep(-20, 0)).toBe(0);
    expect(swipeStep(-80, 120)).toBe(0);
  });
});

describe('coverCrop', () => {
  it('trims the sides of a wide image', () => {
    const crop = coverCrop(2, 1.6);
    expect(crop.repeat).toEqual([0.8, 1]);
    expect(crop.offset[0]).toBeCloseTo(0.1);
    expect(crop.offset[1]).toBe(0);
  });

  it('keeps the top of a tall image', () => {
    const crop = coverCrop(1, 1.6);
    expect(crop.repeat).toEqual([1, 0.625]);
    expect(crop.offset[1]).toBeCloseTo(0.375);
  });
});
