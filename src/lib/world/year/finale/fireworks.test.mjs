import { afterEach, expect, test, vi } from 'vitest';
import * as THREE from 'three';
import { PaperAssets } from '../../paper/paper-assets.ts';
import { FinaleFireworks } from './fireworks.ts';
import { EFFECT_OFFSET, INSTANCE_COUNT, OUTER_RAYS, OUTER_SEGMENTS } from './firework-shell.ts';
import { BASE_FOV } from '../camera/camera.ts';
import { JOURNEY_END } from '../../route/route.ts';

const cleanups = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0)) cleanup();
});

function setup(reduced = false) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(BASE_FOV, 1.6, 0.1, 100);
  const assets = new PaperAssets();
  const fireworks = new FinaleFireworks(assets, scene, camera, reduced);
  cleanups.push(() => {
    fireworks.destroy();
    assets.dispose();
  });
  return { scene, camera, fireworks };
}

test('each explosion batches its shell rays, trails, and launch comet in one instanced mesh', () => {
  const { scene } = setup();
  const group = scene.getObjectByName('paper-finale-fireworks');

  expect(group).toBeTruthy();
  expect(group.children).toHaveLength(3);
  expect(group.children.map(mesh => mesh.name)).toEqual(['paper-firework-0', 'paper-firework-1', 'paper-firework-2']);
  for (const mesh of group.children) {
    expect(mesh).toBeInstanceOf(THREE.InstancedMesh);
    expect(mesh.count).toBe(INSTANCE_COUNT);
    expect(mesh.material.forceSinglePass).toBe(true);
    expect(mesh.material.opacity).toBe(0);
  }
});

test('each burst holds one cohesive shell hue and cycles through all five festive colours across waves', () => {
  const { scene, fireworks } = setup();
  const meshes = scene.getObjectByName('paper-finale-fireworks').children;
  const colour = new THREE.Color();
  const head = new THREE.Color();

  // Every outer ray inside one burst shares one saturated shell colour, not confetti.
  for (const mesh of meshes) {
    const outerTrailColours = new Set();
    for (let ray = 0; ray < OUTER_RAYS; ray++) {
      const base = ray * OUTER_SEGMENTS;
      mesh.getColorAt(base, head);
      mesh.getColorAt(base + 2, colour);
      outerTrailColours.add(colour.getHex());
      expect(Math.max(head.r, head.g, head.b)).toBeGreaterThan(0.9);
      expect(head.r + head.g + head.b).toBeGreaterThan(colour.r + colour.g + colour.b);
    }
    expect(outerTrailColours.size).toBe(1);
  }

  // Across two waves, the salute cycles through all five festive shell hues.
  const seen = new Set();
  fireworks.update(0, JOURNEY_END, true, false);
  for (let step = 0; step < 30; step++) {
    fireworks.update(0.25, JOURNEY_END, true, false);
    for (const mesh of meshes) {
      mesh.getColorAt(2, colour);
      seen.add(colour.getHex());
    }
  }
  expect(seen.size).toBe(5);
});

test.each([
  [568, 320],
  [390, 844],
  [1440, 900],
])('spark heads remain wider than two pixels at %ix%i', (width, height) => {
  const { camera, scene, fireworks } = setup();
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  fireworks.resize(width, height);
  fireworks.update(0, JOURNEY_END, true, width / height < 0.85);
  fireworks.update(0.65, JOURNEY_END, true, width / height < 0.85);
  scene.updateMatrixWorld(true);
  const mesh = scene.getObjectByName('paper-firework-0');
  const instance = new THREE.Matrix4();
  for (let ray = 0; ray < OUTER_RAYS; ray++) {
    mesh.getMatrixAt(ray * OUTER_SEGMENTS, instance);
    const left = new THREE.Vector3(-0.5, 0, 0).applyMatrix4(instance).applyMatrix4(mesh.matrixWorld).project(camera);
    const right = new THREE.Vector3(0.5, 0, 0).applyMatrix4(instance).applyMatrix4(mesh.matrixWorld).project(camera);
    expect(Math.hypot(((right.x - left.x) * width) / 2, ((right.y - left.y) * height) / 2)).toBeGreaterThan(2);
  }
});

test('destroy removes the bursts and releases their geometry and materials', () => {
  const { scene, fireworks } = setup();
  const group = scene.getObjectByName('paper-finale-fireworks');
  const burst = group.children[0];

  const materialDispose = vi.spyOn(burst.material, 'dispose');
  const geometryDispose = vi.spyOn(burst.geometry, 'dispose');
  const instanceDispose = group.children.map(mesh => vi.spyOn(mesh, 'dispose'));
  fireworks.destroy();
  fireworks.destroy();

  expect(scene.getObjectByName('paper-finale-fireworks')).toBeUndefined();
  expect(materialDispose).toHaveBeenCalled();
  expect(geometryDispose).toHaveBeenCalledTimes(1);
  for (const dispose of instanceDispose) expect(dispose).toHaveBeenCalledTimes(1);
});

test('reduced motion keeps the blossomed shells still without more instance buffer writes', () => {
  const { scene, fireworks } = setup(true);
  const group = scene.getObjectByName('paper-finale-fireworks');
  expect(group.children).toHaveLength(3);

  fireworks.update(0, JOURNEY_END, true, false);
  group.updateMatrixWorld(true);
  const snapshot = group.children.map(mesh => [
    mesh.matrixWorld.toArray(),
    mesh.material.opacity,
    Array.from(mesh.instanceMatrix.array),
    mesh.instanceMatrix.version,
  ]);
  for (let frame = 0; frame < 60 * 20; frame++) fireworks.update(1 / 60, JOURNEY_END, true, false);
  group.updateMatrixWorld(true);

  expect(
    group.children.map(mesh => [
      mesh.matrixWorld.toArray(),
      mesh.material.opacity,
      Array.from(mesh.instanceMatrix.array),
      mesh.instanceMatrix.version,
    ]),
  ).toEqual(snapshot);
  for (const mesh of group.children) expect(mesh.material.opacity).toBeGreaterThan(0.5);
});

test('a resize refreshes reduced-motion spark widths once', () => {
  const { scene, fireworks } = setup(true);
  fireworks.resize(1440, 900);
  fireworks.update(0, JOURNEY_END, true, false);
  const mesh = scene.getObjectByName('paper-firework-0');
  const before = mesh.instanceMatrix.version;
  fireworks.resize(568, 320);
  fireworks.update(0.1, JOURNEY_END, true, false);
  const after = mesh.instanceMatrix.version;
  expect(after).toBeGreaterThan(before);
  fireworks.update(0.1, JOURNEY_END, true, false);
  expect(mesh.instanceMatrix.version).toBe(after);
});

test('a still finale clears the bursts once and then writes nothing', () => {
  const { scene, fireworks } = setup();
  const group = scene.getObjectByName('paper-finale-fireworks');

  fireworks.update(1 / 60, 0, false, false);
  for (const mesh of group.children) mesh.material.opacity = 0.5;
  fireworks.update(1 / 60, 0, false, false);
  for (const mesh of group.children) expect(mesh.material.opacity).toBe(0.5);
});

test('leaving the finale clears the bursts', () => {
  const { scene, fireworks } = setup();
  const group = scene.getObjectByName('paper-finale-fireworks');

  fireworks.update(0.5, 1000, true, false);
  fireworks.update(0.3, 1000, true, false);
  expect(group.children[0].material.opacity).toBeGreaterThan(0);

  fireworks.update(0.5, 0, false, false);
  for (const mesh of group.children) expect(mesh.material.opacity).toBe(0);
});

test('the salute launches every 0.85 seconds and keeps two or three bursts visible after the opening', () => {
  const { scene, fireworks } = setup();
  const meshes = scene.getObjectByName('paper-finale-fireworks').children;
  const geometry = meshes.map(mesh => mesh.geometry);
  const lastVisible = [false, false, false];
  const launches = [];
  fireworks.update(0, JOURNEY_END, true, false);

  for (let frame = 1; frame <= 60 * 20; frame++) {
    fireworks.update(1 / 60, JOURNEY_END, true, false);
    const visible = meshes.map(mesh => mesh.material.opacity > 0.01);
    for (let index = 0; index < meshes.length; index++) {
      if (visible[index] && !lastVisible[index]) launches.push(frame / 60);
      lastVisible[index] = visible[index];
    }
    if (frame > 60 * 1.8) expect(visible.filter(Boolean).length).toBeGreaterThanOrEqual(2);
  }

  expect(launches.length).toBeGreaterThan(20);
  for (let index = 1; index < launches.length; index++) {
    expect(launches[index] - launches[index - 1]).toBeCloseTo(0.85, 1);
  }
  expect(meshes.map(mesh => mesh.geometry)).toEqual(geometry);
});

test.each([
  [1440, 900],
  [768, 900],
  [390, 844],
  [360, 640],
  [568, 320],
])('all bursts fit the %ix%i frame and leave the greeting clear', (width, height) => {
  const { camera, scene, fireworks } = setup();
  fireworks.resize(width, height);
  camera.aspect = width / height;
  camera.position.set(98, 4, 8);
  camera.lookAt(98, 3, 0);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  const portrait = camera.aspect < 0.85;
  const point = new THREE.Vector3();
  const meshes = scene.getObjectByName('paper-finale-fireworks').children;
  const instance = new THREE.Matrix4();
  fireworks.update(0, JOURNEY_END, true, portrait);

  for (let frame = 0; frame < 80; frame++) {
    fireworks.update(0.1, JOURNEY_END, true, portrait);
    scene.updateMatrixWorld(true);
    for (const mesh of meshes) {
      if (mesh.material.opacity < 0.01) continue;
      for (let i = 0; i < mesh.count; i++) {
        mesh.getMatrixAt(i, instance);
        if (instance.elements[0] === 0 && instance.elements[1] === 0) continue;
        point.set(0, 0, 0).applyMatrix4(instance).applyMatrix4(mesh.matrixWorld).project(camera);
        expect(Math.abs(point.x)).toBeLessThan(0.98);
        expect(Math.abs(point.y)).toBeLessThan(0.98);
        const overCopy =
          height <= 600 && width >= height
            ? (Math.abs(point.x) < 0.9 && point.y > 0.05 && point.y < 0.78) || (point.x < -0.2 && point.y > 0.82)
            : portrait
              ? Math.abs(point.x) < 0.9 && point.y > 0.22 && point.y < 0.79
              : Math.abs(point.x) < 0.5 && point.y > 0.05 && point.y < 0.6;
        expect(overCopy, `burst overlaps the greeting at ${point.x}, ${point.y}`).toBe(false);
      }
    }
  }
});

test('a launch comet climbs to the centre before shell rays fly apart on separate trajectories', () => {
  const { scene, fireworks } = setup();
  const mesh = scene.getObjectByName('paper-firework-0');
  const matrix = new THREE.Matrix4();
  const at = index => {
    mesh.getMatrixAt(index, matrix);
    return new THREE.Vector3().setFromMatrixPosition(matrix);
  };
  fireworks.update(0, JOURNEY_END, true, false);
  fireworks.update(0.08, JOURNEY_END, true, false);
  const cometLow = at(EFFECT_OFFSET).y;
  fireworks.update(0.12, JOURNEY_END, true, false);
  expect(at(EFFECT_OFFSET).y).toBeGreaterThan(cometLow);

  fireworks.update(0.35, JOURNEY_END, true, false);
  const before = [at(0), at(OUTER_SEGMENTS)];
  const scale = mesh.scale.toArray();
  const rotation = mesh.quaternion.toArray();
  fireworks.update(0.5, JOURNEY_END, true, false);
  const after = [at(0), at(OUTER_SEGMENTS)];

  expect(after[0].distanceTo(after[1])).toBeGreaterThan(before[0].distanceTo(before[1]));
  expect(mesh.scale.toArray()).toEqual(scale);
  expect(mesh.quaternion.toArray()).toEqual(rotation);
});

test('the salute waits for the finale handoff and restarts with its opening burst', () => {
  const { scene, fireworks } = setup();
  const meshes = scene.getObjectByName('paper-finale-fireworks').children;
  fireworks.update(1, JOURNEY_END, false, false);
  for (const mesh of meshes) expect(mesh.material.opacity).toBe(0);
  fireworks.update(0, JOURNEY_END, true, false);
  fireworks.update(0.5, JOURNEY_END, true, false);
  const opening = meshes.map(mesh => mesh.material.opacity);
  fireworks.update(1, 0, false, false);
  fireworks.update(0, JOURNEY_END, true, false);
  fireworks.update(0.5, JOURNEY_END, true, false);
  expect(meshes.map(mesh => mesh.material.opacity)).toEqual(opening);
});
