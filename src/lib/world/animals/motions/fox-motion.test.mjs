import { expect, test } from 'vitest';
import * as THREE from 'three';
import { PaperAssets } from '../../paper/paper-assets.ts';
import { PaperDetail } from '../../paper/paper-detail.ts';
import { Fox } from '../figures/fox.ts';
import { foxHead } from './fox-motion.ts';

test('the fox leans its head without detaching from its fixed torso', () => {
  const root = new THREE.Group();
  const assets = new PaperAssets();
  let part;
  const detail = Fox.create(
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
  const torso = detail.build();
  const ray = new THREE.Raycaster();
  try {
    expect(part.apply).toBe(foxHead);
    for (let time = 0; time <= 8; time += 0.1) {
      foxHead(part, { time, delta: 0.1, distance: 0, reduced: false });
      root.updateMatrixWorld(true);
      const neck = part.mesh.localToWorld(new THREE.Vector3(0, -0.22, 1));
      ray.set(neck, new THREE.Vector3(0, 0, -1));
      expect(ray.intersectObject(torso).length, `neck attachment at ${time}s`).toBeGreaterThan(0);
      expect(part.mesh.rotation.x).toBe(0);
      expect(part.mesh.rotation.y).toBe(0);
    }
    foxHead(part, { time: 1.02, delta: 0.1, distance: 0, reduced: false });
    expect(part.mesh.rotation.z).toBeGreaterThan(0.15);
    foxHead(part, { time: 1.02, delta: 0.1, distance: 0, reduced: true });
    expect(part.mesh.rotation.z).toBe(0);
    expect(part.mesh.position.toArray()).toEqual(part.position.toArray());
  } finally {
    root.traverse(object => {
      if (object instanceof THREE.Mesh) object.geometry.dispose();
    });
    assets.dispose();
  }
});
