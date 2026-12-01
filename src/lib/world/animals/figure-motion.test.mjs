import { expect, test } from 'vitest';
import * as THREE from 'three';
import { PaperAssets } from '../paper/paper-assets.ts';
import { PaperDetail } from '../paper/paper-detail.ts';
import { motionFor } from '../part-motion.ts';
import { Beehive, Bird, Bunny, Cat, Cow, Deer, Fox, Hedgehog, Owl, PondWithFrog, Snowman, Squirrel } from './index.ts';

const FIGURES = [Beehive, Bird, Bunny, Cat, Cow, Deer, Fox, Hedgehog, Owl, PondWithFrog, Snowman, Squirrel];

function figure(Animal) {
  const assets = new PaperAssets();
  const root = new THREE.Group();
  const parts = [];
  new Animal(
    {
      assets,
      detail: (name, x, z, scale) => new PaperDetail(assets, root, name, x, 0, z, scale),
      animate: (mesh, kind, key) =>
        parts.push({
          mesh,
          kind,
          key,
          position: mesh.position.clone(),
          rotation: mesh.rotation.clone(),
          scale: mesh.scale.clone(),
          phase: 0,
          worldX: 0,
          startedAt: 0,
          apply: motionFor(kind),
        }),
    },
    0,
  );
  return { parts, destroy: () => assets.dispose() };
}

test.each(FIGURES.map(Animal => [Animal.name, Animal]))(
  '%s returns every paper part to rest with reduced motion',
  (_name, Animal) => {
    const { parts, destroy } = figure(Animal);
    try {
      for (const time of [0.2, 0.5, 1, 1.8]) {
        for (const part of parts) {
          part.apply(part, { time, delta: 1 / 60, reduced: false, distance: 0 });
          part.apply(part, { time: time + 0.1, delta: 1 / 60, reduced: true, distance: 0 });
          expect(part.mesh.position.toArray(), part.kind).toEqual(part.position.toArray());
          expect(part.mesh.rotation.toArray(), part.kind).toEqual(part.rotation.toArray());
          expect(part.mesh.scale.toArray(), part.kind).toEqual(part.scale.toArray());
        }
      }
    } finally {
      destroy();
    }
  },
);
