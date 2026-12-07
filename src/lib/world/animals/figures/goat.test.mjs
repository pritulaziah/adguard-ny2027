import { expect, test } from 'vitest';
import * as THREE from 'three';
import { Goat } from './goat.ts';
import { PaperAssets } from '../../paper/paper-assets.ts';
import { PaperDetail } from '../../paper/paper-detail.ts';
import { INK } from '../../paper/paper-colors.ts';

test('the goat faces the reader with two visible eyes', () => {
  const assets = new PaperAssets();
  const root = new THREE.Group();
  const detail = Goat.create(
    {
      detail: (name, at) => new PaperDetail(assets, root, name, at.x, 0, 0),
      animate: () => {},
    },
    0,
  ).detail;
  detail.build();
  root.updateMatrixWorld(true);
  const head = root.getObjectByName('goat-head');
  const ray = new THREE.Raycaster();
  try {
    for (const x of [-0.092, 0.092]) {
      const origin = head.localToWorld(new THREE.Vector3(x, 0.04, 1));
      ray.set(origin, new THREE.Vector3(0, 0, -1));
      const hit = ray.intersectObject(head, true)[0];
      expect(hit, `eye at x=${x}`).toBeDefined();
      const color = new THREE.Color().fromBufferAttribute(hit.object.geometry.attributes.color, hit.face.a);
      expect('#' + color.getHexString(), `visible eye at x=${x}`).toBe(INK);
    }
  } finally {
    root.traverse(object => {
      if (object.isMesh) object.geometry.dispose();
    });
    assets.dispose();
  }
});
