import { expect, test } from 'vitest';
import * as THREE from 'three';
import { PaperAssets } from '../../paper/paper-assets.ts';
import { PaperDetail } from '../../paper/paper-detail.ts';
import { Hedgehog } from '../figures/hedgehog.ts';
import { hedgehogStep } from './hedgehog-motion.ts';

test('the hedgehog shuffles a short distance beside the fixed stump and stays on the ground', () => {
  const root = new THREE.Group();
  const assets = new PaperAssets();
  let part;
  const detail = Hedgehog.create(
    {
      assets,
      detail: name => new PaperDetail(assets, root, name, 0, 0, 0),
      animate: (mesh, apply) => {
        part = {
          mesh,
          position: mesh.position.clone(),
          rotation: mesh.rotation.clone(),
          scale: mesh.scale.clone(),
          phase: 0,
          startedAt: 0,
          apply,
        };
      },
    },
    0,
  ).detail;
  const stump = detail.build();
  root.updateMatrixWorld(true);
  const ground = new THREE.Box3().setFromObject(part.mesh).min.y;
  const stumpRest = new THREE.Box3().setFromObject(stump);
  try {
    expect(part.apply).toBe(hedgehogStep);
    for (let time = 0; time <= 8; time += 0.1) {
      hedgehogStep(part, { time, delta: 0.1, distance: 0, reduced: false });
      root.updateMatrixWorld(true);
      const bottom = new THREE.Box3().setFromObject(part.mesh).min.y;
      expect(Math.abs(bottom - ground), `ground contact at ${time}s`).toBeLessThan(0.01);
      expect(part.mesh.position.x).toBeGreaterThanOrEqual(part.position.x - 0.13);
      expect(part.mesh.position.x).toBeLessThanOrEqual(part.position.x);
      expect(new THREE.Box3().setFromObject(stump).equals(stumpRest)).toBe(true);
    }
    hedgehogStep(part, { time: 1.02, delta: 0.1, distance: 0, reduced: false });
    expect(part.mesh.position.x).toBeLessThan(part.position.x - 0.1);
    hedgehogStep(part, { time: 5, delta: 0.1, distance: 0, reduced: false });
    expect(part.mesh.position.x).toBe(part.position.x);
    hedgehogStep(part, { time: 1.02, delta: 0.1, distance: 0, reduced: false });
    hedgehogStep(part, { time: 1.02, delta: 0.1, distance: 0, reduced: true });
    expect(part.mesh.position.toArray()).toEqual(part.position.toArray());
    expect(part.mesh.rotation.z).toBe(0);
  } finally {
    root.traverse(object => {
      if (object instanceof THREE.Mesh) object.geometry.dispose();
    });
    assets.dispose();
  }
});
