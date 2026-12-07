import { expect, test } from 'vitest';
import * as THREE from 'three';
import { PaperAssets } from '../paper/paper-assets.ts';
import { PaperDetail } from '../paper/paper-detail.ts';
import { Bear } from './figures/bear.ts';
import { Mouse } from './figures/mouse.ts';
import { Penguin } from './figures/penguin.ts';
import { Rooster } from './figures/rooster.ts';
import { Sheep } from './figures/sheep.ts';
import { Stork } from './figures/stork.ts';
import { Goat } from './figures/goat.ts';
import { Reindeer } from './figures/reindeer.ts';
import { bearHead, bearPaw } from './motions/bear-motion.ts';
import { mouseHead, mouseTail } from './motions/mouse-motion.ts';
import { penguinHead, penguinWing } from './motions/penguin-motion.ts';
import { roosterHead } from './motions/rooster-motion.ts';
import { sheepHead } from './motions/sheep-motion.ts';
import { storkHead, storkWing } from './motions/stork-motion.ts';
import { goatHead, goatTail } from './motions/goat-motion.ts';
import { reindeerBow, reindeerEar } from './motions/reindeer-motion.ts';

function partFor(apply) {
  const mesh = new THREE.Group();
  mesh.position.set(1, 2, 0.1);
  mesh.rotation.set(0, 0, -0.05);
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

function frame(time, reduced = false) {
  return { time, delta: 1 / 60, reduced, distance: 1 };
}

test.each([
  ['penguinHead', penguinHead, 8.6],
  ['penguinWing', penguinWing, 8.6],
  ['sheepHead', sheepHead, 9.0],
  ['storkHead', storkHead, 8.8],
  ['storkWing', storkWing, 8.8],
  ['bearHead', bearHead, 9.2],
  ['bearPaw', bearPaw, 9.2],
  ['roosterHead', roosterHead, 8.8],
  ['mouseHead', mouseHead, 8.4],
  ['mouseTail', mouseTail, 8.4],
  ['goatHead', goatHead, 9.4],
  ['goatTail', goatTail, 9.4],
  ['reindeerBow', reindeerBow, 9.8],
  ['reindeerEar', reindeerEar, 9.8],
])('%s moves in the paper plane, rests cleanly, and obeys reduced motion', (_name, apply, period) => {
  const part = partFor(apply);
  let moved = false;
  for (let time = 0; time < period; time += 0.05) {
    apply(part, frame(time));
    expect(part.mesh.rotation.x).toBe(part.rotation.x);
    expect(part.mesh.rotation.y).toBe(part.rotation.y);
    expect(part.mesh.position.x).toBe(part.position.x);
    expect(part.mesh.position.z).toBe(part.position.z);
    if (
      Math.abs(part.mesh.rotation.z - part.rotation.z) > 0.05 ||
      Math.abs(part.mesh.position.y - part.position.y) > 0.01
    ) {
      moved = true;
    }
  }
  expect(moved).toBe(true);

  apply(part, frame(period - 0.05));
  expect(part.mesh.position.toArray()).toEqual(part.position.toArray());
  expect(part.mesh.rotation.toArray()).toEqual(part.rotation.toArray());

  apply(part, frame(0.6));
  apply(part, frame(0.6, true));
  expect(part.mesh.position.toArray()).toEqual(part.position.toArray());
  expect(part.mesh.rotation.toArray()).toEqual(part.rotation.toArray());
});

test.each([
  [Penguin, 3],
  [Sheep, 2],
  [Stork, 3],
  [Bear, 3],
  [Rooster, 2],
  [Mouse, 3],
  [Goat, 3],
  [Reindeer, 3],
])('%s stays inside its mesh budget', (Animal, count) => {
  const root = new THREE.Group();
  const assets = new PaperAssets();
  const detail = new PaperDetail(assets, root, 'figure', 0, 0, 0);
  try {
    Animal.create({ assets, detail: () => detail, animate: () => {} }, 0);
    detail.build();
    let meshes = 0;
    root.traverse(object => {
      if (object instanceof THREE.Mesh) meshes++;
    });
    expect(meshes).toBe(count);
  } finally {
    assets.dispose();
  }
});
