import { expect, test } from 'vitest';
import * as THREE from 'three';
import { deerBow, deerFlick } from './motions/deer-motion.ts';
import { bunnyFold } from './motions/bunny-motion.ts';
import { snowmanWave } from './motions/snowman-motion.ts';
import { birdPeck, birdLift } from './motions/bird-motion.ts';
import { Deer } from './figures/deer.ts';
import { Bunny } from './figures/bunny.ts';
import { Snowman } from './figures/snowman.ts';
import { Bird } from './figures/bird.ts';
import { still } from '../part-motion.ts';
import { PaperAssets } from '../paper/paper-assets.ts';
import { PaperDetail } from '../paper/paper-detail.ts';

const GESTURES = [
  { name: 'deer bow', apply: deerBow, period: 9.6, peak: 0.67, angle: -0.16 },
  { name: 'deer ear', apply: deerFlick, period: 9.6, peak: 1.26, angle: 0.24 },
  { name: 'bunny fold', apply: bunnyFold, period: 8.4, peak: 0.695, angle: -0.42 },
  { name: 'snowman wave', apply: snowmanWave, period: 9.2, peak: 0.45, angle: 0.26 },
  { name: 'bird peck', apply: birdPeck, period: 8.8, peak: 0.43, angle: 0.18 },
  { name: 'bird wing', apply: birdLift, period: 8.8, peak: 1.23, angle: 0.24 },
];

function partFor(apply) {
  const mesh = new THREE.Group();
  mesh.position.set(1, 2, 0.055);
  mesh.rotation.set(0, 0, -0.12);
  return {
    mesh,
    position: mesh.position.clone(),
    rotation: mesh.rotation.clone(),
    scale: mesh.scale.clone(),
    phase: 0,
    worldX: 1,
    startedAt: 0,
    apply,
  };
}

function frameAt(time, reduced = false) {
  return { time, delta: 1 / 60, reduced, distance: 1 };
}

test.each(GESTURES)('$name stays in its paper plane and rests between gestures', ({ apply, period, peak, angle }) => {
  const part = partFor(apply);
  for (let time = 0; time < period * 2; time += 1 / 60) {
    apply(part, frameAt(time));
    expect(Number.isFinite(part.mesh.rotation.z)).toBe(true);
    expect(Math.abs(part.mesh.rotation.z - part.rotation.z)).toBeLessThanOrEqual(Math.abs(angle) + 1e-9);
    expect(part.mesh.rotation.x).toBe(part.rotation.x);
    expect(part.mesh.rotation.y).toBe(part.rotation.y);
    expect(part.mesh.position.toArray()).toEqual(part.position.toArray());
    expect(part.mesh.scale.toArray()).toEqual(part.scale.toArray());
  }
  apply(part, frameAt(peak));
  expect(part.mesh.rotation.z - part.rotation.z).toBeCloseTo(angle);
  for (const time of [2, 4, 6, period - 0.01]) {
    apply(part, frameAt(time));
    expect(part.mesh.rotation.z).toBe(part.rotation.z);
  }
});

test.each(GESTURES)('$name restarts on click and returns to rest with reduced motion', ({ apply, peak }) => {
  const part = partFor(apply);
  apply(part, frameAt(peak));
  const first = part.mesh.rotation.z;
  part.startedAt = 40;
  apply(part, frameAt(40 + peak));
  expect(part.mesh.rotation.z).toBeCloseTo(first);
  apply(part, frameAt(40 + peak, true));
  expect(part.mesh.rotation.z).toBe(part.rotation.z);
});

test('the snowman gives two separate waves before the pause', () => {
  const part = partFor(snowmanWave);
  for (const time of [0.45, 1.27]) {
    snowmanWave(part, frameAt(time));
    expect(part.mesh.rotation.z).toBeGreaterThan(part.rotation.z + 0.2);
  }
  for (const time of [0.86, 1.7, 4]) {
    snowmanWave(part, frameAt(time));
    expect(part.mesh.rotation.z).toBe(part.rotation.z);
  }
});

test('the figures bind gestures to their existing paper parts', () => {
  const assets = new PaperAssets();
  const root = new THREE.Group();
  const parts = [];
  const ctx = {
    assets,
    detail: (name, at) => new PaperDetail(assets, root, name, at.x, 0, at.z, at.scale ?? 1),
    animate: (mesh, apply) => parts.push({ name: mesh.name, apply }),
  };
  try {
    Deer.create(ctx, 0);
    Bunny.create(ctx, 0);
    Snowman.create(ctx, 0);
    Bird.create(ctx, 0);
    expect(parts).toEqual([
      { name: 'deer-head', apply: deerBow },
      { name: 'deer-ear', apply: deerFlick },
      { name: 'bunny-head', apply: still },
      { name: 'bunny-right-ear', apply: bunnyFold },
      { name: 'paper-snowman-arm', apply: snowmanWave },
      { name: 'bird', apply: still },
      { name: 'bird-head', apply: birdPeck },
      { name: 'bird-wing', apply: birdLift },
    ]);
  } finally {
    assets.dispose();
  }
});
