import { ROAD_Z } from '../../route/route.ts';
import { expect, test } from 'vitest';
import { riverCenterX, riverSlopeX, RIVER_FAR_Z, RIVER_NEAR_Z, sampleRiver } from './river-curve.ts';

test('river keeps broad bends from the horizon and centers under the bridge', () => {
  expect(sampleRiver(0).z).toBeCloseTo(RIVER_FAR_Z);
  expect(sampleRiver(1).z).toBeCloseTo(RIVER_NEAR_Z);
  expect(riverCenterX(ROAD_Z)).toBeCloseTo(0, 4);

  // Frequent narrow turns made the depth bands dominate the meadow.
  const samples = Array.from({ length: 201 }, (_, index) => sampleRiver(index / 200));
  const sidewaysTravel = samples
    .slice(1)
    .reduce((sum, sample, index) => sum + Math.abs(sample.x - samples[index].x), 0);
  expect(sidewaysTravel).toBeLessThan(5.2);
  expect(Math.max(...samples.map(sample => Math.abs(sample.slope)))).toBeLessThan(1.2);
  expect(riverCenterX(-4.3)).toBeGreaterThan(2);
  expect(riverCenterX(1.2)).toBeLessThan(-0.45);

  for (const z of [-5.8, -4.3, -2.6, -0.9, 0, 1.2]) {
    expect(riverCenterX(z - 1e-5)).toBeCloseTo(riverCenterX(z + 1e-5), 4);
    expect(riverSlopeX(z - 1e-5)).toBeCloseTo(riverSlopeX(z + 1e-5), 4);
  }
});
