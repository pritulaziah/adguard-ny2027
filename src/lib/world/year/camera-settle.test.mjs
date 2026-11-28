import { expect, test } from 'vitest';
import * as THREE from 'three';
import { CameraSettle } from './camera-settle.ts';

function setup(distance) {
  const camera = new THREE.PerspectiveCamera();
  const target = new THREE.Vector3(distance, 0, 0);
  return { camera, target };
}

test('the camera settles once it is inside the distance of its target', () => {
  const settle = new CameraSettle();
  const { camera, target } = setup(0.05);

  expect(settle.update(0.016, camera, target, false, false)).toBe(true);
});

test('a camera that cannot close the gap settles after the time limit', () => {
  const settle = new CameraSettle();
  const { camera, target } = setup(4);

  expect(settle.update(0.5, camera, target, false, false)).toBe(false);
  expect(settle.update(0.5, camera, target, false, false)).toBe(true);
});

test('a moving or already settled camera never settles twice', () => {
  const settle = new CameraSettle();
  const { camera, target } = setup(0);

  expect(settle.update(1, camera, target, true, false)).toBe(false);
  expect(settle.update(1, camera, target, false, true)).toBe(false);
});

test('a reset starts a new wait', () => {
  const settle = new CameraSettle();
  const { camera, target } = setup(4);

  expect(settle.update(0.8, camera, target, false, false)).toBe(false);
  settle.reset();
  expect(settle.update(0.8, camera, target, false, false)).toBe(false);
});
