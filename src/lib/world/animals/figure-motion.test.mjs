import { expect, test } from 'vitest';
import * as THREE from 'three';
import { PaperAssets } from '../paper/paper-assets.ts';
import { PaperDetail } from '../paper/paper-detail.ts';
import {
  Beehive,
  Badger,
  Bunny,
  Cat,
  Cow,
  Deer,
  Fox,
  Hedgehog,
  Owl,
  PondWithFrog,
  Snowman,
  Squirrel,
} from './index.ts';

const FIGURES = [Beehive, Badger, Bunny, Cat, Cow, Deer, Fox, Hedgehog, Owl, PondWithFrog, Snowman, Squirrel];

function figure(Animal) {
  const assets = new PaperAssets();
  const root = new THREE.Group();
  const parts = [];
  Animal.create(
    {
      assets,
      detail: (name, at) => new PaperDetail(assets, root, name, at.x, 0, at.z, at.scale ?? 1),
      animate: (mesh, apply, key) =>
        parts.push({
          mesh,
          key,
          position: mesh.position.clone(),
          rotation: mesh.rotation.clone(),
          scale: mesh.scale.clone(),
          phase: 0,
          worldX: 0,
          startedAt: 0,
          apply,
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
          expect(part.mesh.position.toArray(), part.mesh.name).toEqual(part.position.toArray());
          expect(part.mesh.rotation.toArray(), part.mesh.name).toEqual(part.rotation.toArray());
          expect(part.mesh.scale.toArray(), part.mesh.name).toEqual(part.scale.toArray());
        }
      }
    } finally {
      destroy();
    }
  },
);
