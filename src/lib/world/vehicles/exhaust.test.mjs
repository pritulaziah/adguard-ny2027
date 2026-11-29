import { expect, test } from 'vitest';
import * as THREE from 'three';
import { PaperAssets } from '../paper-assets.ts';
import { VanExhaust } from './exhaust.ts';

test('the exhaust draws its puffs in one instanced mesh', () => {
  const assets = new PaperAssets();
  const scene = new THREE.Scene();
  const exhaust = new VanExhaust(assets, scene);
  const mesh = scene.getObjectByName('paper-van-exhaust');

  expect(mesh).toBeInstanceOf(THREE.InstancedMesh);
  expect(mesh.count).toBe(0);
  expect(mesh.visible).toBe(false);

  // The first call spawns a puff, the second draws it.
  exhaust.update(10, 2, 0.2, false);
  exhaust.update(10, 2, 0.016, false);
  expect(mesh.count).toBe(5);
  expect(mesh.visible).toBe(true);

  const matrix = new THREE.Matrix4();
  mesh.getMatrixAt(0, matrix);
  expect(matrix.elements[12]).toBeCloseTo(9.07, 1);
  expect(matrix.elements[13]).toBeCloseTo(0.58, 1);
  expect(matrix.elements[14]).toBeCloseTo(0.1, 2);
  expect(matrix.elements[0]).toBeGreaterThan(0.3);

  // A puff that is not alive keeps a zero scale, so it draws nothing.
  mesh.getMatrixAt(1, matrix);
  expect(matrix.elements[0]).toBe(0);

  exhaust.update(10, 2, 1, true);
  expect(mesh.visible).toBe(false);
  expect(mesh.count).toBe(0);

  exhaust.destroy();
  expect(scene.getObjectByName('paper-van-exhaust')).toBeUndefined();
  assets.dispose();
});
