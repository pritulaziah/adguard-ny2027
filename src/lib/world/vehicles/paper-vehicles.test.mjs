import { expect, test, vi } from 'vitest';
import * as THREE from 'three';
import { PaperAssets } from '../paper/paper-assets.ts';
import { SeasonalFleet } from './index.ts';
import { VanExhaust } from './exhaust.ts';
import { JOURNEY_END, stopX } from '../route/route.ts';
import { FINALE_CAR_X } from '../route/finale.ts';
import { bridgeLift, ROAD_SURFACE_Y, SUMMER_BRIDGE_X } from '../route/summer-bridge.ts';

const assets = new PaperAssets();

function inventory(scene) {
  let meshes = 0;
  const geometries = new Set();
  scene.traverse(object => {
    if (!(object instanceof THREE.Mesh)) return;
    meshes++;
    geometries.add(object.geometry);
  });
  return { meshes, geometries: geometries.size };
}

test('one retro van drives continuously from start through every season and finale', () => {
  const scene = new THREE.Scene();
  const fleet = new SeasonalFleet(assets, scene);
  const van = scene.getObjectByName('paper-retro-van');
  expect(van).toBeTruthy();

  for (const distance of [0, stopX(1), stopX(2), stopX(4), stopX(5), stopX(7), JOURNEY_END]) {
    fleet.update(distance, 1 / 60, 0, true);
    expect(van.position.x).toBeCloseTo(distance, 5);
  }

  fleet.update(JOURNEY_END, 1 / 60, 1, false);
  const parkedX = van.position.x;
  expect(parkedX).toBeCloseTo(FINALE_CAR_X, 5);
  fleet.update(JOURNEY_END, 1 / 60, 1, false, 9);
  expect(van.position.x - parkedX).toBeCloseTo(9);
});

test('the single-car fleet merges still parts and removes legacy seasonal vehicles', () => {
  const scene = new THREE.Scene();
  new SeasonalFleet(assets, scene);
  const { meshes, geometries } = inventory(scene);

  expect(meshes).toBeLessThan(20);
  expect(scene.getObjectByName('paper-retro-van')).toBeTruthy();
  for (const legacy of [
    'paper-sleigh-winter',
    'paper-sleigh-festive',
    'paper-bicycle',
    'paper-autumn-minivan',
    'paper-hero-punt',
  ]) {
    expect(scene.getObjectByName(legacy), legacy).toBeUndefined();
  }
  expect(geometries).toBeLessThan(meshes);
});

test('the retro van stays a thin, clearly visible paper silhouette', () => {
  const scene = new THREE.Scene();
  const fleet = new SeasonalFleet(assets, scene);
  fleet.update(stopX(4), 1 / 60, 1, false);
  scene.updateMatrixWorld(true);

  const van = scene.getObjectByName('paper-retro-van');
  const box = new THREE.Box3().setFromObject(van);
  expect(box.max.y - box.min.y).toBeGreaterThan(1.1);
  expect(box.max.z - box.min.z).toBeLessThan(0.3);
});

test('every fleet mesh has baked vertex colors', () => {
  const scene = new THREE.Scene();
  new SeasonalFleet(assets, scene);
  scene.traverse(object => {
    if (!(object instanceof THREE.Mesh)) return;
    const color = object.geometry.getAttribute('color');
    expect(color, object.name || object.geometry.type).toBeTruthy();
    expect(color.count).toBe(object.geometry.getAttribute('position').count);
  });
});

test('van wheels follow the bridge on ascent, descent, reverse travel and reduced motion', () => {
  const scene = new THREE.Scene();
  const fleet = new SeasonalFleet(assets, scene);
  const van = scene.getObjectByName('paper-retro-van');
  const wheels = van.children.filter(child => child instanceof THREE.Mesh);
  expect(wheels).toHaveLength(2);
  for (const direction of [-1, 1]) {
    for (const reduced of [false, true]) {
      for (let i = 0; i <= 120; i++) {
        const x = SUMMER_BRIDGE_X + direction * (-4 + i / 15);
        fleet.update(x, 1 / 60, i / 60, reduced);
        scene.updateMatrixWorld(true);
        for (const wheel of wheels) {
          const center = wheel.getWorldPosition(new THREE.Vector3());
          const clearance = center.y - 0.22 - ROAD_SURFACE_Y - bridgeLift(center.x);
          expect(clearance, `wheel clearance at ${x}`).toBeCloseTo(0.0175, 3);
        }
      }
    }
  }
  fleet.update(SUMMER_BRIDGE_X - 1, 1 / 60, 0, true);
  expect(van.rotation.z).toBeGreaterThan(0.1);
  fleet.update(SUMMER_BRIDGE_X + 1, 1 / 60, 0, true);
  expect(van.rotation.z).toBeLessThan(-0.1);
  fleet.update(SUMMER_BRIDGE_X + 5, 1 / 60, 0, true);
  expect(van.position.y).toBe(0.34);
  expect(van.rotation.z).toBe(0);
});

test('exhaust retains its emission height after the van descends from the bridge', () => {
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

test('the van drives through every season without a snow trail', () => {
  const scene = new THREE.Scene();
  const fleet = new SeasonalFleet(assets, scene);
  for (const reduced of [false, true]) {
    for (const direction of [-1, 1]) {
      for (let frame = 0; frame <= 120; frame++) {
        const progress = direction > 0 ? frame / 120 : 1 - frame / 120;
        fleet.update(JOURNEY_END * progress, 1 / 60, frame / 60, reduced);
        expect(scene.getObjectByName('paper-van-snow')).toBeUndefined();
      }
    }
  }
  expect(scene.getObjectByName('paper-retro-van')).toBeTruthy();
  expect(scene.getObjectByName('paper-van-exhaust')).toBeTruthy();
  fleet.destroy();
  expect(scene.getObjectByName('paper-retro-van')).toBeUndefined();
  expect(scene.getObjectsByProperty('name', 'paper-van-exhaust')).toHaveLength(0);
});

test('the fleet disposes its own geometry and leaves the shared wheel buffers', () => {
  const scene = new THREE.Scene();
  const fleet = new SeasonalFleet(assets, scene);
  const van = scene.getObjectByName('paper-retro-van');
  const meshes = [];
  van.traverse(object => {
    if (object instanceof THREE.Mesh) meshes.push(object);
  });
  const wheel = meshes.find(mesh => assets.owns(mesh.geometry));
  const body = meshes.find(mesh => !assets.owns(mesh.geometry));
  expect(wheel).toBeTruthy();
  expect(body).toBeTruthy();

  const wheelDispose = vi.spyOn(wheel.geometry, 'dispose');
  const bodyDispose = vi.spyOn(body.geometry, 'dispose');
  fleet.destroy();

  expect(wheelDispose).not.toHaveBeenCalled();
  expect(bodyDispose).toHaveBeenCalled();
});
