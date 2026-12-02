import { describe, expect, it } from 'vitest';
import { stationIds } from '../src/content/stations.ts';
import { cameraFrame, poseAt } from '../src/world/framing.ts';
import { stageLayout } from '../src/world/layout.ts';
import { stationPoses } from '../src/world/poses.ts';

const viewports = [
  [360, 740],
  [390, 844],
  [667, 375],
  [768, 1024],
  [844, 390],
  [1024, 768],
  [1440, 900],
  [2560, 1440],
] as const;

const fov = 35;

describe('stageLayout', () => {
  it('puts the panel beside the scene on landscape screens and below it on portrait ones', () => {
    expect(stageLayout(1440, 900).placement).toBe('side');
    expect(stageLayout(667, 375).placement).toBe('side');
    expect(stageLayout(360, 740).placement).toBe('bottom');
    expect(stageLayout(768, 1024).placement).toBe('bottom');
  });

  it.each(viewports)('leaves a usable area for the scene at %ix%i', (width, height) => {
    const { free } = stageLayout(width, height);
    expect(free.width).toBeGreaterThanOrEqual(300);
    expect(free.height).toBeGreaterThanOrEqual(200);
    expect(free.x + free.width).toBeLessThanOrEqual(width);
    expect(free.y + free.height).toBeLessThanOrEqual(height);
  });

  it('gives the scene more room when the bottom panel is collapsed', () => {
    expect(stageLayout(360, 740, true).free.height).toBeGreaterThan(stageLayout(360, 740).free.height);
  });
});

describe('stationPoses', () => {
  it('has one pose per station', () => {
    expect(Object.keys(stationPoses)).toEqual([...stationIds]);
  });
});

describe('poseAt', () => {
  it('rests exactly on each station', () => {
    stationIds.forEach((id, index) => {
      expect(poseAt(index).target).toEqual(stationPoses[id].target);
      expect(poseAt(index).halfWidth).toBeCloseTo(stationPoses[id].halfWidth);
    });
  });

  it('clamps progress outside the path', () => {
    expect(poseAt(-1)).toEqual(poseAt(0));
    expect(poseAt(99)).toEqual(poseAt(stationIds.length - 1));
  });
});

describe('cameraFrame', () => {
  it.each(viewports)('fits every station inside the free area at %ix%i', (width, height) => {
    const { free } = stageLayout(width, height);
    stationIds.forEach((_, index) => {
      const pose = poseAt(index);
      const { distance } = cameraFrame(pose, { width, height }, free, fov);
      const pixelsPerUnit = height / (2 * distance * Math.tan((fov * Math.PI) / 360));
      expect(2 * pose.halfWidth * pixelsPerUnit).toBeLessThanOrEqual(free.width + 0.001);
      expect(2 * pose.halfHeight * pixelsPerUnit).toBeLessThanOrEqual(free.height + 0.001);
    });
  });

  it('shifts the view so the subject is centred in the free area', () => {
    const { free } = stageLayout(1440, 900);
    const { offsetX, offsetY } = cameraFrame(poseAt(0), { width: 1440, height: 900 }, free, fov);
    expect(1440 / 2 - offsetX).toBeCloseTo(free.x + free.width / 2);
    expect(900 / 2 - offsetY).toBeCloseTo(free.y + free.height / 2);
  });
});
