import { expect, test } from 'vitest';
import { CameraSettle } from './camera-settle.ts';

test('the camera settles once it is inside the distance of its target', () => {
  const settle = new CameraSettle();
  expect(settle.update(0.016, 0.05, false, false)).toBe(true);
});

test('a camera that cannot close the gap settles after the time limit', () => {
  const settle = new CameraSettle();
  expect(settle.update(0.5, 4, false, false)).toBe(false);
  expect(settle.update(0.5, 4, false, false)).toBe(true);
});

test('a moving or already settled camera never settles twice', () => {
  const settle = new CameraSettle();
  expect(settle.update(1, 0, true, false)).toBe(false);
  expect(settle.update(1, 0, false, true)).toBe(false);
});

test('a reset starts a new wait', () => {
  const settle = new CameraSettle();
  expect(settle.update(0.8, 4, false, false)).toBe(false);
  settle.reset();
  expect(settle.update(0.8, 4, false, false)).toBe(false);
});
