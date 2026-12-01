import { expect, test } from 'vitest';
import { clampDelta, MAX_FRAME_DELTA } from './frame-delta.ts';

test('an ordinary frame passes through unchanged', () => {
  expect(clampDelta(1 / 60)).toBeCloseTo(1 / 60);
  expect(clampDelta(0)).toBe(0);
});

test('a stalled frame is capped at the shared budget', () => {
  expect(MAX_FRAME_DELTA).toBe(0.05);
  expect(clampDelta(2)).toBe(MAX_FRAME_DELTA);
});

test('a clock that stepped back cannot move the route', () => {
  expect(clampDelta(-0.2)).toBe(0);
});
