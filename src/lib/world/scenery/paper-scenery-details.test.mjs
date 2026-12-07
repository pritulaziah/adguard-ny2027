import { expect, test, vi } from 'vitest';
import * as THREE from 'three';
import { createPaperScenery } from './index.ts';
import { PaperAssets } from '../paper/paper-assets.ts';
import { createScalarUniform } from '../paper/paper-materials.ts';
import { stopX, STORY_END, ROAD_Z } from '../route/route.ts';
import { SEASON_BORDERS } from '../route/seasons.ts';
import { butterfly } from './summer/butterfly-motion.ts';

test('perched birds keep two small feet attached while reacting', async () => {
  const set = await createPaperScenery(new PaperAssets(), createScalarUniform(0));
  set.scene.group.updateMatrixWorld(true);
  for (const key of ['bird', 'owl']) {
    const anchor = set.anchors.get(key);
    const body = key === 'owl' ? anchor.parent : anchor;
    const feet = ['left', 'right'].map(side => body.getObjectByName(`${key}-foot-${side}`));
    for (const foot of feet) {
      expect(Boolean(foot), `${key} has two feet inside its body group`).toBe(true);
      const size = new THREE.Box3().setFromObject(foot).getSize(new THREE.Vector3());
      expect(size.y, `${key} feet stay small`).toBeLessThan(0.13);
      const branchFace = body.parent.localToWorld(new THREE.Vector3(0, 0, 0.112));
      expect(new THREE.Box3().setFromObject(foot).max.z, `${key} toes remain visible over the branch`).toBeGreaterThan(
        branchFace.z,
      );
    }
    const before = feet.map(foot => foot.getWorldPosition(new THREE.Vector3()));
    for (const time of [0.05, 0.2, 0.7]) {
      for (const part of set.scene.parts.filter(part => part.key === key)) {
        part.startedAt = 0;
        part.apply(part, { time, delta: 1 / 60, reduced: false, distance: part.worldX });
      }
      set.scene.group.updateMatrixWorld(true);
      feet.forEach((foot, index) => {
        expect(
          foot.getWorldPosition(new THREE.Vector3()).distanceTo(before[index]),
          `${key} keeps its grip during a reaction`,
        ).toBeLessThan(1e-6);
      });
    }
  }
}, 60000);

test('small animals keep their relative size and pond foliage stays clear', async () => {
  const set = await createPaperScenery(new PaperAssets(), createScalarUniform(0));
  set.scene.group.updateMatrixWorld(true);
  for (const [key, width, height] of [
    ['hedgehog', 0.95, 0.6],
    ['bird', 0.6, 0.5],
    ['squirrel', 0.95, 1.1],
    ['owl', 0.65, 1.0],
  ]) {
    const anchor = set.anchors.get(key);
    const figure = key === 'owl' ? anchor.parent : anchor;
    const size = new THREE.Box3().setFromObject(figure).getSize(new THREE.Vector3());
    expect(size.x, `${key} width`).toBeLessThanOrEqual(width);
    expect(size.y, `${key} height`).toBeLessThanOrEqual(height);
  }
  const squirrel = set.anchors.get('squirrel');
  const acorn = set.scene.group.getObjectByName('squirrel-acorn');
  expect(acorn, 'the squirrel keeps its joined paw and acorn').toBeDefined();
  expect(acorn.parent, 'the paw remains attached to the fixed body anchor').toBe(squirrel);
  expect(squirrel.getObjectById(acorn.id), 'the figure anchor contains the moving cut').toBe(acorn);
  const frogX = stopX(3) + 3.05;
  for (const flowers of set.scene.group.getObjectsByProperty('name', 'spring-meadow-cluster')) {
    expect(Math.abs(flowers.position.x - frogX), 'flowers stay outside the pond').toBeGreaterThan(1.5);
  }
}, 60000);

test('static groups bake into the owner mesh and parts build their own', async () => {
  const { PaperDetail } = await import('../paper/paper-detail.ts');
  const root = new THREE.Group();
  const detail = new PaperDetail(new PaperAssets(), root, 'paper-test', 0, 0, 0);
  const group = detail.child(1, 0, 0);
  group.oval(0.2, 0.2, '#ffffff');
  const part = detail.part('paper-test-part', 0, 1, 0);
  part.oval(0.2, 0.2, '#ffffff');

  const mesh = detail.build();
  expect(mesh).toBeInstanceOf(THREE.Mesh);
  // The owner holds one mesh: the static group leaves no mesh and no node.
  expect(detail.group.children.filter(child => child instanceof THREE.Mesh)).toHaveLength(1);
  expect(part.group.children.filter(child => child instanceof THREE.Mesh)).toHaveLength(1);
  expect(detail.group.children).toHaveLength(2);
  // A caller can tell the owner by type: a static group has no geometry.
  expect('buildGeometry' in group).toBe(false);
});

test('summer butterflies cover all summer stops, clear of the stories, hive, and road', async () => {
  const set = await createPaperScenery(new PaperAssets(), createScalarUniform(0));
  const hive = set.scene.group.getObjectByName('paper-beehive');
  if (!hive) throw new Error('the beehive is missing');
  const butterflies = set.scene.parts.filter(part => part.apply === butterfly);
  expect(butterflies).toHaveLength(5);
  for (const stop of [4, 5, 6]) {
    expect(
      butterflies.some(part => Math.abs(part.worldX - stopX(stop)) < 5),
      `a butterfly beside summer stop ${stop}`,
    ).toBe(true);
  }
  const positions = butterflies.map(part => part.worldX).sort((a, b) => a - b);
  expect(positions.at(-1) - positions[0], 'flights span the summer section').toBeGreaterThan(stopX(6) - stopX(4));
  for (let i = 1; i < positions.length; i++) {
    expect(positions[i] - positions[i - 1], 'flights have distinct patches').toBeGreaterThan(3);
  }
  for (const butterfly of butterflies) {
    // The bees hover at the hive, so the butterflies must keep clear of it.
    expect(butterfly.worldX, 'butterfly stays left of the hive').toBeLessThan(hive.position.x - 2);
    // The flight path stays outside the central story corridor and the road lane.
    for (let t = 0; t < 36; t += 0.15) {
      butterfly.apply(butterfly, { time: t, delta: 1 / 60, reduced: false, distance: stopX(6) });
      const { x, z } = butterfly.mesh.position;
      for (const stop of [4, 5, 6]) expect(Math.abs(x - stopX(stop))).toBeGreaterThan(2);
      expect(x).toBeGreaterThan(SEASON_BORDERS.summer);
      expect(x).toBeLessThan(SEASON_BORDERS.autumn);
      expect(z < ROAD_Z - 0.5 || z > ROAD_Z + 0.5).toBe(true);
    }
  }
});

test('summer meadow trees stay clear of the autumn trees and the central story', async () => {
  const { PaperDetail } = await import('../paper/paper-detail.ts');
  const { addSummerMeadow } = await import('./summer/index.ts');
  const root = new THREE.Group();
  const details = [];
  const assets = new PaperAssets();
  addSummerMeadow(
    {
      assets,
      group: root,
      detail: (name, at) => {
        const detail = new PaperDetail(assets, root, name, at.x, at.y ?? 0.34, at.z ?? 0, at.scale ?? 1);
        details.push(detail);
        return detail;
      },
      place: (name, at) => {
        const group = new THREE.Group();
        group.name = name;
        group.position.set(at.x, at.y ?? 0.34, at.z ?? 0);
        group.scale.setScalar(at.scale ?? 1);
        root.add(group);
        return group;
      },
      animate: () => {},
    },
    stopX(6),
  );
  const trees = details.filter(detail => ['summer-meadow-linden', 'summer-meadow-birch'].includes(detail.group.name));
  expect(trees).toHaveLength(2);
  for (const detail of trees) {
    const geometry = detail.buildGeometry();
    expect(geometry, detail.group.name).not.toBeNull();
    const mesh = new THREE.Mesh(geometry);
    detail.group.add(mesh);
    root.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(mesh);
    // The meadow trees stay clear of the story column.
    expect(box.max.x).toBeLessThan(stopX(6) + 4.8);
    expect(box.min.x).toBeGreaterThan(stopX(6) - 6.0);
    const inCentre = box.min.x < stopX(6) + 2 && box.max.x > stopX(6) - 2;
    expect(inCentre, `${detail.group.name} stays outside the story column`).toBe(false);
    geometry.dispose();
  }
});

test('autumn undergrowth stays inside its season and leaves the road and figures clear', async () => {
  const set = await createPaperScenery(new PaperAssets(), createScalarUniform(0));
  set.scene.group.updateMatrixWorld(true);
  const shrubs = set.scene.group.getObjectsByProperty('name', 'autumn-berry-shrub');
  const floor = set.scene.group.getObjectsByProperty('name', 'autumn-forest-floor');
  expect(shrubs.length).toBeGreaterThan(0);
  expect(floor.some(plant => plant.position.z > 1)).toBe(true);
  expect(floor.some(plant => plant.position.z < -0.5)).toBe(true);

  const figures = ['paper-bunny', 'paper-squirrel', 'paper-cat', 'paper-mouse', 'paper-hedgehog'].map(name => ({
    name,
    box: new THREE.Box3().setFromObject(set.scene.group.getObjectByName(name)),
  }));
  for (const plant of [...shrubs, ...floor]) {
    const box = new THREE.Box3().setFromObject(plant);
    expect(box.min.x, 'plants start after the river').toBeGreaterThan(SEASON_BORDERS.autumn);
    expect(box.max.x, 'plants end before winter').toBeLessThan(SEASON_BORDERS.winterEnd);
    expect(box.max.y, 'plants stay below the story').toBeLessThan(1.4);
    expect(box.min.z > ROAD_Z + 0.5 || box.max.z < ROAD_Z - 0.5, 'plants stay outside the road').toBe(true);
    if (!floor.includes(plant)) continue;
    for (const figure of figures) {
      expect(
        box.max.x < figure.box.min.x - 0.05 || box.min.x > figure.box.max.x + 0.05,
        `${plant.name} at ${plant.position.x}, z ${plant.position.z}, bounds ${box.min.x}..${box.max.x} leaves space around ${figure.name} ${figure.box.min.x}..${figure.box.max.x}`,
      ).toBe(true);
    }
  }
}, 60000);

test('the scenery builds in one pass without yielding to the frame loop', async () => {
  // The build no longer slices itself. A yield here would let the loading
  // screen paint mid-build again, which the project dropped on purpose.
  const frame = vi.fn(callback => setTimeout(() => callback(performance.now()), 0));
  vi.stubGlobal('requestAnimationFrame', frame);
  try {
    await createPaperScenery(new PaperAssets(), createScalarUniform(0));
    expect(frame).not.toHaveBeenCalled();
  } finally {
    vi.unstubAllGlobals();
  }
}, 60000);

test('the scenery build starts no portrait download', () => {
  // The finale pictures belong to the end of the route. The build makes the
  // sprites and their shadows only, so the first frame never waits for them.
  const set = createPaperScenery(new PaperAssets(), createScalarUniform(0));
  expect(set.scene.group).toBeInstanceOf(THREE.Group);
  expect(set.portraits.started).toBe(false);
  for (const name of ['agnar', 'tengu', 'diana']) {
    const sprite = set.scene.group.getObjectByName(`paper-mascot-${name}-sprite`);
    expect(sprite?.visible, `${name} waits for its picture`).toBe(false);
  }
}, 60000);

test('the finale sprites show their picture when the portraits arrive', async () => {
  const set = createPaperScenery(new PaperAssets(), createScalarUniform(0));
  set.portraits.load(STORY_END);
  await new Promise(resolve => setTimeout(resolve, 0));
  for (const name of ['agnar', 'tengu', 'diana']) {
    const sprite = set.scene.group.getObjectByName(`paper-mascot-${name}-sprite`);
    expect(sprite?.visible, `${name} shows its picture`).toBe(true);
    expect(sprite?.material.map).toBeInstanceOf(THREE.Texture);
  }
}, 60000);
