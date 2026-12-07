import { expect, test } from 'vitest';
import * as THREE from 'three';
import { Badger } from './badger.ts';
import { Fox } from './fox.ts';
import { PaperAssets } from '../../paper/paper-assets.ts';
import { PaperDetail } from '../../paper/paper-detail.ts';
import { BADGER_MASK, CREAM } from '../../paper/paper-colors.ts';
import { badgerNod } from '../motions/badger-motion.ts';

test('the cub stays low and smaller than the fox, with separated face stripes and a cream forehead', () => {
  const assets = new PaperAssets();
  const root = new THREE.Group();
  const parts = [];
  const ctx = {
    detail: (name, at) => new PaperDetail(assets, root, name, at.x, 0, at.z, at.scale ?? 1),
    animate: (mesh, apply, key) => parts.push({ mesh, apply, key }),
  };
  const cub = Badger.create(ctx, 0).detail;
  const fox = Fox.create(ctx, 3).detail;
  cub.build();
  fox.build();
  root.updateMatrixWorld(true);
  try {
    const size = new THREE.Box3().setFromObject(cub.group).getSize(new THREE.Vector3());
    const foxSize = new THREE.Box3().setFromObject(fox.group).getSize(new THREE.Vector3());
    expect(size.y).toBeLessThan(foxSize.y * 0.75);
    expect(size.x).toBeGreaterThan(size.y * 1.2);
    expect(size.y).toBeLessThan(0.95);
    const head = cub.group.getObjectByName('badger-head');
    const ray = new THREE.Raycaster();
    for (const [x, y, color] of [
      [0, 0.14, CREAM],
      [-0.18, 0.1, BADGER_MASK],
      [0.18, 0.1, BADGER_MASK],
    ]) {
      ray.set(head.localToWorld(new THREE.Vector3(x, y, 1)), new THREE.Vector3(0, 0, -1));
      const hit = ray.intersectObject(head, true)[0];
      expect(hit).toBeDefined();
      expect(
        '#' + new THREE.Color().fromBufferAttribute(hit.object.geometry.attributes.color, hit.face.a).getHexString(),
      ).toBe(color);
    }
    expect(parts.filter(part => part.key === 'badger').map(part => part.apply)).toEqual([badgerNod]);
  } finally {
    root.traverse(object => {
      if (object.isMesh) object.geometry.dispose();
    });
    assets.dispose();
  }
});

test('the cub nods in the paper plane and restores its pose for reduced motion and repeated clicks', () => {
  const mesh = new THREE.Group();
  const part = {
    mesh,
    position: mesh.position.clone(),
    rotation: mesh.rotation.clone(),
    scale: mesh.scale.clone(),
    phase: 0,
    startedAt: 0,
  };
  const frame = (time, reduced = false) => ({ time, reduced, delta: 1 / 60, distance: 0 });
  badgerNod(part, frame(0.82));
  expect(mesh.rotation.z).toBeCloseTo(-0.09);
  expect(mesh.position.toArray()).toEqual(part.position.toArray());
  part.startedAt = 20;
  badgerNod(part, frame(20.82));
  expect(mesh.rotation.z).toBeCloseTo(-0.09);
  badgerNod(part, frame(20.82, true));
  expect(mesh.rotation.toArray()).toEqual(part.rotation.toArray());
  badgerNod(part, frame(25));
  expect(mesh.matrixAutoUpdate).toBe(false);
});
