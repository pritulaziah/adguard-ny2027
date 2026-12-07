import { expect, test } from 'vitest';
import * as THREE from 'three';
import { createPaperScenery } from './index.ts';
import { PaperAssets } from '../paper/paper-assets.ts';
import { still } from '../part-motion.ts';
import { createScalarUniform } from '../paper/paper-materials.ts';
import { STORY_END, TRACK_LENGTH, stopX } from '../route/route.ts';
import { CameraRig } from '../year/camera/camera.ts';

test('every scenery object has its own mesh and keeps colors', async () => {
  const assets = new PaperAssets();
  const set = await createPaperScenery(assets, createScalarUniform(0));

  // Shape templates are keyed by depth, not by size. A size-keyed cache grows to hundreds.
  expect(assets.templateCount).toBeLessThan(100);
  expect(set.scene.parts.length).toBeGreaterThan(30);
  for (const part of set.scene.parts) expect(typeof part.apply, part.mesh.name).toBe('function');

  // Anchors that never move stay out of the frame loop.
  expect(set.scene.animated.length).toBeGreaterThan(20);
  expect(set.scene.animated.length).toBeLessThan(set.scene.parts.length);
  expect(set.scene.animated.some(part => part.apply === still)).toBe(false);

  for (const part of set.scene.animated) {
    expect(Number.isFinite(part.worldX), part.mesh.name).toBe(true);
    expect(part.worldX).toBeGreaterThan(-20);
    expect(part.worldX).toBeLessThan(TRACK_LENGTH);
  }

  // A figure's head, eyes, and accessories must act as one paper puppet.
  for (const key of set.anchors.keys()) {
    const figure = set.scene.parts.filter(part => part.key === key);
    expect(new Set(figure.map(part => part.phase)).size, key).toBe(1);
    for (const part of figure) expect(part.mesh.userData.gesturePhase, key).toBe(part.phase);
  }

  // Static details no longer collapse into two route-wide batches.
  expect(set.scene.group.getObjectByName('folded-paper-details')).toBeUndefined();
  expect(set.scene.group.getObjectByName('folded-paper-firs')).toBeUndefined();

  const objects = [
    ...set.scene.group.getObjectsByProperty('name', 'paper-fir'),
    ...set.scene.group.getObjectsByProperty('name', 'paper-cloud'),
    ...set.scene.group.getObjectsByProperty('name', 'layered-paper-tree-spring-green'),
    ...set.scene.group.getObjectsByProperty('name', 'paper-cabin'),
    ...set.scene.group.getObjectsByProperty('name', 'spring-meadow-cluster'),
  ];
  expect(objects.length).toBeGreaterThan(30);
  for (const object of objects) {
    const mesh = object.children.find(child => child instanceof THREE.Mesh);
    expect(mesh, object.name).toBeInstanceOf(THREE.Mesh);
    const color = mesh.geometry.getAttribute('color');
    expect(color, object.name).toBeTruthy();
    expect(color.count).toBe(mesh.geometry.getAttribute('position').count);
  }

  // Static child shapes merge into the object mesh. Animated parts stay separate.
  let meshes = 0;
  let unnamed = 0;
  set.scene.group.traverse(object => {
    if (!(object instanceof THREE.Mesh)) return;
    meshes++;
    if (!object.name) unnamed++;
  });
  expect(meshes).toBeLessThan(260);
  expect(unnamed).toBe(0);

  // Every story stop keeps two figures on opposite sides of its centre.
  const pairs = [
    { animals: ['penguin', 'snowman'], stop: 1 },
    { animals: ['fox', 'badger'], stop: 2 },
    { animals: ['deer', 'frog'], stop: 3 },
    { animals: ['sheep', 'stork'], stop: 4 },
    { animals: ['goat', 'rooster'], stop: 5 },
    { animals: ['cow', 'bear'], stop: 6 },
    { animals: ['bunny', 'squirrel'], stop: 7 },
    { animals: ['cat', 'mouse'], stop: 8 },
    { animals: ['owl', 'hedgehog'], stop: 9 },
  ];
  // The mascots are still figures: they have no gesture control.
  expect([...set.anchors.keys()].sort()).toEqual(
    ['reindeer', 'beehive', ...pairs.flatMap(pair => pair.animals)].sort(),
  );
  expect(set.scene.group.getObjectsByProperty('name', 'paper-snowman')).toHaveLength(1);
  expect(set.scene.group.getObjectByName('paper-bird-branch')).toBeUndefined();
  expect(set.scene.group.getObjectsByProperty('name', 'paper-badger')).toHaveLength(1);
  set.scene.group.updateMatrixWorld(true);
  for (const { animals, stop } of pairs) {
    const centre = stopX(stop);
    const left = set.anchors.get(animals[0]).getWorldPosition(new THREE.Vector3());
    const right = set.anchors.get(animals[1]).getWorldPosition(new THREE.Vector3());
    expect(left.x, `${animals[0]} is left of its story`).toBeLessThan(centre - 2);
    expect(right.x, `${animals[1]} is right of its story`).toBeGreaterThan(centre + 2);
    expect(centre - left.x).toBeLessThan(4.5);
    expect(right.x - centre).toBeLessThan(4.5);
  }
  expect(set.scene.group.getObjectByName('paper-willow')).toBeUndefined();
  expect(set.scene.group.getObjectsByProperty('name', 'paper-cabin')).toHaveLength(0);
  expect(set.scene.group.getObjectByName('paper-finale-tree')).toBeTruthy();
  expect(set.scene.group.getObjectByName('paper-finale-gifts-back')).toBeTruthy();
  expect(set.scene.group.getObjectByName('paper-finale-gifts-front')).toBeTruthy();
}, 60000);

test('every animated part can run its motion', async () => {
  const set = await createPaperScenery(new PaperAssets(), createScalarUniform(0));
  for (const part of set.scene.animated) {
    expect(
      () =>
        part.apply(part, {
          time: 1,
          delta: 1 / 60,
          reduced: false,
          distance: part.worldX,
        }),
      part.mesh.name,
    ).not.toThrow();
  }
}, 60000);

test('main trees keep a similar apparent height across seasons while distant trees stay small', async () => {
  const set = await createPaperScenery(new PaperAssets(), createScalarUniform(0));
  set.scene.group.updateMatrixWorld(true);
  const camera = new THREE.PerspectiveCamera(54, 1440 / 900, 0.1, 100);
  const rig = new CameraRig(camera, true);
  rig.resize(1440, 900);
  const mainTrees = set.scene.group.children.filter(
    object =>
      object.name === 'paper-fir' ||
      object.name.startsWith('layered-paper-tree-') ||
      ['summer-meadow-linden', 'summer-meadow-birch'].includes(object.name),
  );
  const heights = [];
  for (const tree of mainTrees) {
    const bounds = new THREE.Box3().setFromObject(tree);
    if (tree.name.startsWith('layered-paper-tree-') && Math.abs(tree.position.x - stopX(3)) < 6) {
      expect(bounds.max.x, 'pond-side crowns leave the story text and button clear').toBeLessThan(stopX(3) - 2.25);
    }
    rig.update(0, true, tree.position.x, 0);
    const top = new THREE.Vector3(tree.position.x, bounds.max.y, tree.position.z).project(camera);
    const bottom = new THREE.Vector3(tree.position.x, bounds.min.y, tree.position.z).project(camera);
    heights.push(top.y - bottom.y);
  }
  expect(mainTrees).toHaveLength(25);
  expect(Math.max(...heights) / Math.min(...heights), 'near-tree heights vary by at most 20%').toBeLessThanOrEqual(1.2);
  const distant = set.scene.group.getObjectsByProperty('name', 'distant-ridge-tree');
  expect(distant.length).toBeGreaterThan(10);
  for (const tree of distant) {
    const size = new THREE.Box3().setFromObject(tree).getSize(new THREE.Vector3());
    expect(size.y, 'ridge silhouettes remain a separate, smaller depth layer').toBeLessThan(1.3);
  }
}, 60000);

test('forest firs grow by 10% from the spaced layout', async () => {
  const set = await createPaperScenery(new PaperAssets(), createScalarUniform(0));
  set.scene.group.updateMatrixWorld(true);
  const firs = set.scene.group.getObjectsByProperty('name', 'paper-fir');
  const previousHeights = [
    [-6.2, 3.2],
    [-3.6, 3.35],
    [7.0, 3.2],
    [10.1, 3.25],
    [stopX(1) + 4.85, 3.25],
    [STORY_END - 2.7, 3.2],
    [STORY_END + 7.5, 3.3],
    [STORY_END + 10.2, 3.15],
  ];
  expect(firs).toHaveLength(previousHeights.length);
  for (const [x, height] of previousHeights) {
    const fir = firs.find(tree => Math.abs(tree.position.x - x) < 1e-6);
    expect(fir, `fir at x=${x}`).toBeDefined();
    const bounds = new THREE.Box3().setFromObject(fir);
    expect(bounds.max.y - bounds.min.y, `10% taller at x=${x}`).toBeCloseTo(height * 1.1, 5);
  }
}, 60000);

test('nearby tree crowns leave gaps between small groups along the full route', async () => {
  const set = await createPaperScenery(new PaperAssets(), createScalarUniform(0));
  set.scene.group.updateMatrixWorld(true);
  const trees = set.scene.group.children.filter(
    object =>
      object.name === 'paper-fir' ||
      object.name.startsWith('layered-paper-tree-') ||
      ['summer-meadow-linden', 'summer-meadow-birch'].includes(object.name),
  );
  const crowns = trees.map(tree => new THREE.Box3().setFromObject(tree)).sort((a, b) => a.min.x - b.min.x);
  let end = -Infinity;
  let count = 0;
  for (const crown of crowns) {
    count = crown.min.x > end + 0.08 ? 1 : count + 1;
    end = count === 1 ? crown.max.x : Math.max(end, crown.max.x);
    expect(count, `tree crowns form a continuous group near x=${crown.min.x}`).toBeLessThanOrEqual(2);
  }
}, 60000);
