import { expect, test } from 'vitest';
import * as THREE from 'three';
import { PaperAssets } from './paper/paper-assets.ts';
import { isAnimated, still } from './part-motion.ts';
import { foxHead } from './animals/motions/fox-motion.ts';
import { PaperDetail } from './paper/paper-detail.ts';
import { stopX } from './route/route.ts';
import { SEASON_BORDERS } from './route/seasons.ts';
import { addSummerButterflies } from './scenery/summer/butterflies.ts';
import { butterfly, butterflyWing } from './scenery/summer/butterfly-motion.ts';

test('a part keeps its rest transform while a motion runs', () => {
  const mesh = new THREE.Group();
  mesh.position.set(1, 2, 3);
  mesh.rotation.set(0.1, 0.2, 0.3);
  const frame = { time: 0, delta: 1 / 60, reduced: false, distance: 0 };
  const part = {
    mesh,
    position: mesh.position.clone(),
    rotation: mesh.rotation.clone(),
    scale: mesh.scale.clone(),
    phase: 0,
    worldX: 1,
    apply: foxHead,
  };
  part.apply(part, frame);
  expect(mesh.position.x).toBe(1);
  expect(mesh.rotation.y).toBeCloseTo(0.2);
  expect(part.position.toArray()).toEqual([1, 2, 3]);
  expect(part.rotation.z).toBeCloseTo(0.3);
});

test('a still part stays out of the frame loop', () => {
  expect(isAnimated({ apply: still })).toBe(false);
  expect(isAnimated({ apply: foxHead })).toBe(true);
});

test('a butterfly hovers near its flower without darting or flipping', () => {
  const mesh = new THREE.Group();
  const apply = butterfly;
  const part = {
    mesh,
    position: new THREE.Vector3(50, 1.5, 0),
    rotation: new THREE.Euler(),
    scale: new THREE.Vector3(1, 1, 1),
    phase: 0,
    worldX: 50,
    apply,
  };
  const frame = { time: 0, delta: 1 / 120, reduced: false, distance: 50 };
  const previous = new THREE.Vector3();
  let maxStep = 0;
  for (let i = 0; i < 2400; i++) {
    previous.copy(mesh.position);
    frame.time = i / 120;
    apply(part, frame);
    if (i > 0) maxStep = Math.max(maxStep, mesh.position.distanceTo(previous));
    expect(Math.abs(mesh.position.x - part.position.x), 'stays near its flower').toBeLessThanOrEqual(0.5);
    expect(Math.abs(mesh.position.y - part.position.y), 'stays near its flower').toBeLessThanOrEqual(0.2);
    expect(Math.abs(mesh.position.z - part.position.z), 'stays near its flower').toBeLessThanOrEqual(0.1);
    // The old dragonfly motion flipped the paper a full half-turn.
    expect(Math.abs(mesh.rotation.y), 'turns the body instead of flipping').toBeLessThanOrEqual(0.25);
  }
  expect(maxStep, 'no dart between perches').toBeLessThan(0.02);
});

test('summer butterflies stay symmetric, clear of the story and road, and keep their size', () => {
  const root = new THREE.Group();
  const details = [];
  const parts = [];
  const assets = new PaperAssets();
  addSummerButterflies({
    assets,
    group: root,
    cameraX: null,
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
    animate: (mesh, apply) => {
      mesh.matrixAutoUpdate = true;
      parts.push({
        mesh,
        position: mesh.position.clone(),
        rotation: mesh.rotation.clone(),
        scale: mesh.scale.clone(),
        phase: parts.length * 0.73,
        worldX: mesh.position.x,
        apply,
      });
    },
  });
  for (const detail of details) detail.build();
  root.updateMatrixWorld(true);

  const bodies = parts.filter(part => part.apply === butterfly);
  const wings = parts.filter(part => part.apply === butterflyWing);
  expect(bodies).toHaveLength(3);
  expect(wings).toHaveLength(12);

  for (const part of bodies) {
    // Symmetric body layering around z = 0 keeps both flight directions intact.
    const box = new THREE.Box3().setFromObject(part.mesh);
    const localCentreZ = (box.min.z + box.max.z) / 2 - part.position.z;
    expect(Math.abs(localCentreZ)).toBeLessThan(1e-4);

    // No scale ramp and no season gate: the camera pans past the insect, so it
    // enters the frame at the edge and the renderer cull is its appearance.
    part.apply(part, { time: 1, delta: 1 / 60, reduced: false, distance: SEASON_BORDERS.summer });
    expect(part.mesh.scale.x).toBeCloseTo(part.scale.x);
    expect(part.mesh.visible).toBe(true);
    part.apply(part, { time: 1, delta: 1 / 60, reduced: false, distance: stopX(4) });
    expect(part.mesh.scale.x).toBeCloseTo(part.scale.x);
    for (const mesh of [part.mesh, ...part.mesh.children]) {
      expect(mesh.frustumCulled, 'the renderer cull hides the insect').toBe(true);
    }

    // Flight path stays outside the central story corridor and clear of the road lane.
    for (let t = 0; t < 36; t += 0.15) {
      part.apply(part, { time: t, delta: 1 / 60, reduced: false, distance: stopX(4) });
      expect(Math.abs(part.mesh.position.x - stopX(4))).toBeGreaterThan(2);
      expect(part.mesh.position.z < -0.25 || part.mesh.position.z > 0.3).toBe(true);
    }
  }

  // Wing beat animates in-plane and varies by insect.
  const zAngles = wings.map(part => {
    part.apply(part, { time: 0.42, delta: 1 / 60, reduced: false, distance: stopX(4) });
    return part.mesh.rotation.z;
  });
  expect(new Set(zAngles.map(angle => angle.toFixed(4))).size).toBeGreaterThan(4);

  // The two sides of one insect flap together: equal angles, opposite signs.
  for (const insect of [0, 1, 2]) {
    for (const pair of [-1, 1]) {
      const sides = wings
        .filter(wing => wing.mesh.userData.butterfly === insect && wing.mesh.userData.wingPair === pair)
        .sort((a, b) => a.mesh.userData.wingSide - b.mesh.userData.wingSide);
      expect(sides, `butterfly ${insect} pair ${pair}`).toHaveLength(2);
      for (const wing of sides) wing.apply(wing, { time: 0.42, delta: 1 / 60, reduced: false, distance: stopX(4) });
      expect(sides[1].mesh.rotation.z, `butterfly ${insect} pair ${pair}`).toBeCloseTo(-sides[0].mesh.rotation.z, 10);
    }
  }
});
