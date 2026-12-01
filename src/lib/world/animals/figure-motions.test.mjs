import { expect, test } from 'vitest';
import * as THREE from 'three';
import { cowHead, cowTail, cowEar } from './motions/cow-motion.ts';
import { catHead, catBlink, catTail } from './motions/cat-motion.ts';
import { beeOrbit } from './motions/beehive-motion.ts';
import { frogHop } from './motions/frog-motion.ts';
import { Cow } from './figures/cow.ts';
import { Cat } from './figures/cat.ts';
import { Beehive } from './figures/beehive.ts';
import { PondWithFrog } from './figures/pond-with-frog.ts';
import { PaperAssets } from '../paper/paper-assets.ts';
import { PaperDetail } from '../paper/paper-detail.ts';

function partFor(apply, position = [1, 2, 3], scale = [1, 1, 1]) {
  const mesh = new THREE.Group();
  mesh.position.set(...position);
  mesh.rotation.set(0.1, 0.2, 0.3);
  mesh.scale.set(...scale);
  return {
    mesh,
    position: mesh.position.clone(),
    rotation: mesh.rotation.clone(),
    scale: mesh.scale.clone(),
    phase: 0,
    worldX: 0,
    startedAt: 0,
    apply,
  };
}

function frame(time, reduced = false) {
  return { time, delta: 1 / 60, reduced, distance: 0 };
}

function expectRest(part) {
  expect(part.mesh.position.toArray()).toEqual(part.position.toArray());
  expect(part.mesh.rotation.toArray()).toEqual(part.rotation.toArray());
  expect(part.mesh.scale.toArray()).toEqual(part.scale.toArray());
}

test('a gesture parks a part that holds its rest pose', () => {
  const part = partFor(cowHead);
  part.apply(part, frame(0.5));
  expect(part.mesh.matrixAutoUpdate, 'a moving gesture keeps the matrix live').toBe(true);
  part.apply(part, frame(5));
  expect(part.mesh.matrixAutoUpdate, 'the rest pose still needs one compose').toBe(true);
  part.apply(part, frame(5.1));
  expect(part.mesh.matrixAutoUpdate, 'a still figure leaves the matrix alone').toBe(false);
  part.apply(part, frame(0.5));
  expect(part.mesh.matrixAutoUpdate, 'the next gesture turns updates back on').toBe(true);
});

test('the cow dips its head gently and sweeps its tail without turning its face away', () => {
  const head = partFor(cowHead);
  const tail = partFor(cowTail);
  const ear = partFor(cowEar);
  let dip = 0;
  let sweep = 0;
  let twitch = 0;
  for (let time = 0; time <= 3; time += 0.05) {
    for (const part of [head, tail, ear]) part.apply(part, frame(time));
    dip = Math.max(dip, head.position.y - head.mesh.position.y);
    sweep = Math.max(sweep, Math.abs(tail.mesh.rotation.z - tail.rotation.z));
    twitch = Math.max(twitch, Math.abs(ear.mesh.rotation.z - ear.rotation.z));
    expect(head.mesh.rotation.x).toBe(head.rotation.x);
    expect(head.mesh.rotation.y).toBe(head.rotation.y);
    expect(Math.abs(head.mesh.rotation.z - head.rotation.z)).toBeLessThanOrEqual(0.11);
    expect(head.mesh.position.x).toBe(head.position.x);
    expect(head.mesh.position.z).toBe(head.position.z);
  }
  expect(dip).toBeGreaterThan(0.015);
  expect(dip).toBeLessThanOrEqual(0.03);
  expect(sweep).toBeGreaterThan(0.15);
  expect(twitch).toBeGreaterThan(0.1);
});

test('the cat tilts its head, closes both eyes, then curls its tail', () => {
  const head = partFor(catHead);
  const eyes = partFor(catBlink);
  const tail = partFor(catTail);
  let tilt = 0;
  let blink = 1;
  let curl = 0;
  for (let time = 0; time <= 3; time += 0.025) {
    for (const part of [head, eyes, tail]) part.apply(part, frame(time));
    tilt = Math.max(tilt, Math.abs(head.mesh.rotation.z - head.rotation.z));
    blink = Math.min(blink, eyes.mesh.scale.y);
    curl = Math.max(curl, Math.abs(tail.mesh.rotation.z - tail.rotation.z));
    expect(head.mesh.rotation.y).toBe(head.rotation.y);
    expect(head.mesh.position.toArray()).toEqual(head.position.toArray());
    expect(eyes.mesh.scale.x).toBe(eyes.scale.x);
    expect(eyes.mesh.scale.z).toBe(eyes.scale.z);
  }
  expect(tilt).toBeGreaterThan(0.07);
  expect(tilt).toBeLessThanOrEqual(0.12);
  expect(blink).toBeLessThan(0.12);
  expect(blink).toBeGreaterThan(0);
  expect(curl).toBeGreaterThan(0.1);
});

test('the two bees make coordinated arcs outside the hive without flipping their paper', () => {
  const left = partFor(beeOrbit, [-0.5, 0.92, 0.09]);
  const right = partFor(beeOrbit, [0.48, 0.72, 0.09], [-1, 1, 1]);
  left.mesh.userData.beeSide = -1;
  right.mesh.userData.beeSide = 1;
  let travel = 0;
  for (let time = 0; time <= 4; time += 0.025) {
    for (const part of [left, right]) part.apply(part, frame(time));
    const leftOffset = left.mesh.position.x - left.position.x;
    const rightOffset = right.mesh.position.x - right.position.x;
    expect(leftOffset).toBeLessThanOrEqual(0);
    expect(rightOffset).toBeGreaterThanOrEqual(0);
    expect(leftOffset).toBeCloseTo(-rightOffset, 12);
    travel = Math.max(travel, Math.abs(leftOffset));
    for (const part of [left, right]) {
      expect(part.mesh.position.z).toBe(part.position.z);
      expect(part.mesh.rotation.y).toBe(part.rotation.y);
      expect(part.mesh.scale.toArray()).toEqual(part.scale.toArray());
    }
  }
  expect(travel).toBeGreaterThan(0.15);
  expect(travel).toBeLessThanOrEqual(0.3);
});

test('the frog makes one small hop and rests without stretching or leaving its lily pad', () => {
  const frog = partFor(frogHop);
  let height = 0;
  let rises = 0;
  let previous = frog.position.y;
  for (let time = 0; time <= 7; time += 0.025) {
    frog.apply(frog, frame(time));
    const y = frog.mesh.position.y;
    if (previous === frog.position.y && y > previous) rises++;
    previous = y;
    height = Math.max(height, y - frog.position.y);
    expect(y).toBeGreaterThanOrEqual(frog.position.y);
    expect(frog.mesh.position.x).toBe(frog.position.x);
    expect(frog.mesh.position.z).toBe(frog.position.z);
    expect(frog.mesh.rotation.toArray()).toEqual(frog.rotation.toArray());
    expect(frog.mesh.scale.toArray()).toEqual(frog.scale.toArray());
  }
  expect(height).toBeGreaterThan(0.1);
  expect(height).toBeLessThanOrEqual(0.16);
  expect(rises).toBe(1);
  expectRest(frog);
});

test.each([
  ['cowHead', cowHead],
  ['cowTail', cowTail],
  ['cowEar', cowEar],
  ['catHead', catHead],
  ['catBlink', catBlink],
  ['catTail', catTail],
  ['beeOrbit', beeOrbit],
  ['frogHop', frogHop],
])('%s restores its rest transform and click restarts its gesture', (_name, apply) => {
  const part = partFor(apply);
  for (const time of [0.4, 1, 1.8, 2.4]) apply(part, frame(time));
  apply(part, frame(5));
  expectRest(part);

  const poses = [0.4, 1, 1.8, 2.4].map(time => {
    apply(part, frame(time));
    return [...part.mesh.position.toArray(), ...part.mesh.rotation.toArray(), ...part.mesh.scale.toArray()];
  });
  part.startedAt = 20;
  for (const [index, time] of [0.4, 1, 1.8, 2.4].entries()) {
    apply(part, frame(20 + time));
    const pose = [...part.mesh.position.toArray(), ...part.mesh.rotation.toArray(), ...part.mesh.scale.toArray()];
    pose.forEach((value, coordinate) => {
      if (typeof value === 'number') expect(value).toBeCloseTo(poses[index][coordinate], 10);
      else expect(value).toBe(poses[index][coordinate]);
    });
  }
  apply(part, frame(21, true));
  expectRest(part);
});

function buildFigure(Animal) {
  const root = new THREE.Group();
  const assets = new PaperAssets();
  const detail = new PaperDetail(assets, root, 'figure', 0, 0, 0);
  const parts = [];
  new Animal(
    {
      assets,
      detail: () => detail,
      animate: (mesh, kind) => {
        parts.push({
          mesh,
          kind,
          position: mesh.position.clone(),
          rotation: mesh.rotation.clone(),
          scale: mesh.scale.clone(),
          phase: 0,
          startedAt: 0,
        });
      },
    },
    0,
  );
  detail.build();
  return { root, parts };
}

test.each([
  [Cow, 4],
  [Cat, 4],
  [Beehive, 4],
  [PondWithFrog, 2],
])('%s keeps its existing mesh count', (Animal, count) => {
  const { root } = buildFigure(Animal);
  const meshes = [];
  root.traverse(object => {
    if (object instanceof THREE.Mesh) meshes.push(object);
  });
  expect(meshes).toHaveLength(count);
});

test.each([
  [Cow, cowHead, 'cow-head'],
  [Cat, catHead, 'cat-head'],
])('%s keeps its moving head attached to the body', (Animal, apply, kind) => {
  const { root, parts } = buildFigure(Animal);
  const head = parts.find(part => part.kind === kind);
  const bodyMesh = root.children[0].children.find(child => child instanceof THREE.Mesh);
  const headMesh = head.mesh.children.find(child => child instanceof THREE.Mesh);
  const vertices = headMesh.geometry.attributes.position;
  const point = new THREE.Vector3();
  const ray = new THREE.Raycaster();
  for (let step = 0; step <= 60; step++) {
    apply(head, frame(step / 20));
    root.updateMatrixWorld(true);
    let overlap = false;
    for (let index = 0; index < vertices.count; index++) {
      point.fromBufferAttribute(vertices, index).applyMatrix4(headMesh.matrixWorld);
      ray.set(new THREE.Vector3(point.x, point.y, 10), new THREE.Vector3(0, 0, -1));
      if (ray.intersectObject(bodyMesh, false).length > 0) {
        overlap = true;
        break;
      }
    }
    expect(overlap, `head attachment at ${step / 20}s`).toBe(true);
  }
});
