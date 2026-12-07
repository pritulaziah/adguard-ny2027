import { expect, test } from 'vitest';
import * as THREE from 'three';
import { PaperAssets } from '../paper/paper-assets.ts';
import { VanExhaust } from './exhaust.ts';
import { SeasonalFleet } from './seasonal-fleet.ts';
import { VAN_EXHAUST_OUTLET } from './retro-van.ts';
import { ROAD_Z } from '../route/route.ts';
import { SUMMER_BRIDGE_X } from '../route/summer-bridge.ts';

test('the van keeps one rear outlet at its original height', () => {
  const assets = new PaperAssets();
  const scene = new THREE.Scene();
  const fleet = new SeasonalFleet(assets, scene);
  const body = scene.getObjectByName('paper-retro-van-body');
  const positions = body.geometry.getAttribute('position');
  const outlet = new THREE.Box3();
  for (let index = 0; index < positions.count; index++) {
    const point = new THREE.Vector3().fromBufferAttribute(positions, index);
    if (point.x < -0.93) outlet.expandByPoint(point);
  }
  expect(outlet.min.x).toBeCloseTo(-0.97, 5);
  expect(outlet.min.y).toBeCloseTo(0.2275, 5);
  expect(outlet.max.y).toBeCloseTo(0.3125, 5);
  fleet.destroy();
  assets.dispose();
});

test('a new puff clears the existing rear outlet at the same height', () => {
  const assets = new PaperAssets();
  const scene = new THREE.Scene();
  const fleet = new SeasonalFleet(assets, scene);
  fleet.update(10, 1 / 60, 0, false);
  fleet.update(10, 0, 0, false);
  scene.updateMatrixWorld(true);

  const van = scene.getObjectByName('paper-retro-van');
  const mesh = scene.getObjectByName('paper-van-exhaust');
  const matrix = new THREE.Matrix4();
  mesh.getMatrixAt(0, matrix);
  mesh.geometry.computeBoundingBox();
  const puff = mesh.geometry.boundingBox.clone().applyMatrix4(matrix);
  const body = new THREE.Box3().setFromObject(van);

  expect(puff.max.x).toBeLessThan(body.min.x - 0.01);
  expect(puff.getCenter(new THREE.Vector3()).y).toBeCloseTo(van.position.y + 0.27, 5);

  fleet.destroy();
  assets.dispose();
});

test.each([SUMMER_BRIDGE_X - 1, SUMMER_BRIDGE_X + 1])('the puff starts beyond the tilted pipe at %s', x => {
  const assets = new PaperAssets();
  const scene = new THREE.Scene();
  const fleet = new SeasonalFleet(assets, scene);
  fleet.update(x, 1 / 60, 0, false);
  fleet.update(x, 0, 0, false);
  scene.updateMatrixWorld(true);

  const van = scene.getObjectByName('paper-retro-van');
  const mesh = scene.getObjectByName('paper-van-exhaust');
  const matrix = new THREE.Matrix4();
  mesh.getMatrixAt(0, matrix);
  const actual = new THREE.Vector3().setFromMatrixPosition(matrix);
  const expected = new THREE.Vector3(VAN_EXHAUST_OUTLET.x - 0.06, VAN_EXHAUST_OUTLET.y, VAN_EXHAUST_OUTLET.z);
  expected.applyMatrix4(van.matrixWorld);
  expect(actual.distanceTo(expected)).toBeLessThan(0.00001);

  fleet.destroy();
  assets.dispose();
});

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
  expect(matrix.elements[12]).toBeCloseTo(8.96, 2);
  expect(matrix.elements[13]).toBeCloseTo(0.62, 2);
  expect(matrix.elements[14]).toBeCloseTo(ROAD_Z + VAN_EXHAUST_OUTLET.z, 3);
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

test.each([-2, -0.01])('reverse speed %s clears forward puffs without leaving any to return', speed => {
  const assets = new PaperAssets();
  const scene = new THREE.Scene();
  const exhaust = new VanExhaust(assets, scene);
  const mesh = scene.getObjectByName('paper-van-exhaust');
  exhaust.update(10, 2, 0.2, false);
  exhaust.update(10, 2, 0.016, false);
  expect(mesh.visible).toBe(true);

  exhaust.update(9.9, speed, 0.016, false);
  expect(mesh.visible).toBe(false);
  expect(mesh.count).toBe(0);
  const matrix = new THREE.Matrix4();
  for (let index = 0; index < mesh.instanceMatrix.count; index++) {
    mesh.getMatrixAt(index, matrix);
    expect(matrix.elements[0]).toBe(0);
  }

  exhaust.update(9.9, 0, 0.016, false);
  expect(mesh.visible).toBe(false);
  exhaust.update(9.9, 2, 0.016, false);
  expect(mesh.visible).toBe(false);
  exhaust.update(10, 2, 0.016, false);
  expect(mesh.visible).toBe(true);
  exhaust.destroy();
  assets.dispose();
});

test('a reversing van emits no puffs', () => {
  const assets = new PaperAssets();
  const scene = new THREE.Scene();
  const exhaust = new VanExhaust(assets, scene);
  const mesh = scene.getObjectByName('paper-van-exhaust');
  for (let frame = 0; frame < 120; frame++) {
    exhaust.update(10 - frame / 30, -2, 1 / 60, false);
    expect(mesh.visible).toBe(false);
    expect(mesh.count).toBe(0);
  }
  exhaust.destroy();
  assets.dispose();
});

test('exhaust retains its emission height after the van descends from the bridge', () => {
  const assets = new PaperAssets();
  const scene = new THREE.Scene();
  const exhaust = new VanExhaust(assets, scene);
  exhaust.update(0, 2, 1 / 60, false, 0.5, 0.1);
  exhaust.update(0, 0, 0, false, 0.5, 0.1);
  const mesh = scene.getObjectByName('paper-van-exhaust');
  const matrix = new THREE.Matrix4();
  mesh.getMatrixAt(0, matrix);
  const emissionHeight = matrix.elements[13];
  exhaust.update(0.1, 0, 0.1, false, 0, 0);
  let puff = null;
  for (let index = 0; index < mesh.count; index++) {
    mesh.getMatrixAt(index, matrix);
    if (matrix.elements[0] > 0) puff = { y: matrix.elements[13] };
  }
  expect(puff).not.toBeNull();
  expect(puff.y).toBeGreaterThan(emissionHeight);
  expect(puff.y - emissionHeight).toBeLessThan(0.04);
  exhaust.update(0.1, 0, 0.1, true);
  expect(mesh.count).toBe(0);
  expect(mesh.visible).toBe(false);
  exhaust.destroy();
  expect(scene.getObjectsByProperty('name', 'paper-van-exhaust')).toHaveLength(0);
});
