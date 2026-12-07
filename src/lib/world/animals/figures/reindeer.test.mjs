import { expect, test } from 'vitest';
import * as THREE from 'three';
import { Reindeer } from './reindeer.ts';
import { PaperAssets } from '../../paper/paper-assets.ts';
import { PaperDetail } from '../../paper/paper-detail.ts';
import {
  INK,
  REINDEER_ANTLER,
  REINDEER_ANTLER_SHADE,
  REINDEER_COAT,
  REINDEER_LEG,
  REINDEER_MANE,
  REINDEER_MUZZLE,
} from '../../paper/paper-colors.ts';
import { reindeerBow } from '../motions/reindeer-motion.ts';

function buildReindeer() {
  const assets = new PaperAssets();
  const root = new THREE.Group();
  const parts = [];
  const detail = Reindeer.create(
    {
      detail: (name, at) => new PaperDetail(assets, root, name, at.x, 0, 0),
      animate: (mesh, apply, key) =>
        parts.push({
          mesh,
          apply,
          key,
          phase: 0,
          startedAt: 0,
          position: mesh.position.clone(),
          rotation: mesh.rotation.clone(),
          scale: mesh.scale.clone(),
        }),
    },
    0,
  ).detail;
  detail.build();
  root.updateMatrixWorld(true);
  const ray = new THREE.Raycaster();
  const hitAt = (owner, x, y) => {
    ray.set(owner.localToWorld(new THREE.Vector3(x, y, 1)), new THREE.Vector3(0, 0, -1));
    const hit = ray.intersectObject(owner, true)[0];
    expect(hit, `visible paper at ${x}, ${y}`).toBeDefined();
    return {
      color:
        '#' + new THREE.Color().fromBufferAttribute(hit.object.geometry.attributes.color, hit.face.a).getHexString(),
      z: owner.worldToLocal(hit.point.clone()).z,
    };
  };
  return {
    root,
    detail,
    parts,
    hitAt,
    destroy: () => {
      root.traverse(object => {
        if (object.isMesh) object.geometry.dispose();
      });
      assets.dispose();
    },
  };
}

test('the reindeer has branching antlers, a cream neck ruff, and an unspotted coat', () => {
  const figure = buildReindeer();
  const head = figure.root.getObjectByName('reindeer-head');
  try {
    expect(figure.hitAt(head, -0.27, 0.59).color, 'near antler beam').toBe(REINDEER_ANTLER);
    expect(figure.hitAt(head, 0.14, 0.58).color, 'far antler beam').toBe(REINDEER_ANTLER_SHADE);
    expect(figure.hitAt(head, 0.38, -0.13).color, 'pale muzzle').toBe(REINDEER_MUZZLE);
    expect(figure.hitAt(head, 0.045, 0.065).color, 'clear dark eye').toBe(INK);
    for (const [x, y] of [
      [-0.4, 0.92],
      [-0.15, 0.9],
      [0.02, 0.95],
    ]) {
      expect(figure.hitAt(figure.detail.group, x, y).color).toBe(REINDEER_COAT);
    }
    expect(figure.hitAt(figure.detail.group, 0.34, 1.0).color, 'fluffy cream ruff').toBe(REINDEER_MANE);
    expect(figure.hitAt(figure.detail.group, 0.42, 1.28).color, 'clean neck ruff without collar').toBe(REINDEER_MANE);

    const size = new THREE.Box3().setFromObject(figure.root).getSize(new THREE.Vector3());
    expect(size.y, 'the branching antlers rise high above the back').toBeGreaterThan(2.1);
    expect(size.z, 'the figure stays flat paper').toBeLessThan(0.4);
    expect(figure.parts.every(part => part.key === 'reindeer')).toBe(true);
  } finally {
    figure.destroy();
  }
});

test('dark antlers contrast with snow and four paper legs remain separate above the hooves', () => {
  const figure = buildReindeer();
  const ray = new THREE.Raycaster();
  try {
    const near = new THREE.Color(REINDEER_ANTLER);
    const far = new THREE.Color(REINDEER_ANTLER_SHADE);
    const luminance = color => color.r * 0.2126 + color.g * 0.7152 + color.b * 0.0722;
    expect(luminance(near), 'antlers stay dark against the winter sky').toBeLessThan(0.15);
    expect(luminance(far), 'far antler stays darker than the near cut').toBeLessThan(luminance(near) * 0.65);

    for (const [x, color] of [
      [-0.49, REINDEER_LEG],
      [-0.29, REINDEER_LEG],
      [0.17, REINDEER_LEG],
      [0.38, REINDEER_LEG],
    ]) {
      expect(figure.hitAt(figure.detail.group, x, 0.13).color, 'leg above its hoof').toBe(color);
      const hoof = figure.hitAt(figure.detail.group, x, 0.045);
      expect(hoof.color, 'small dark hoof on each leg').toBe(INK);
      expect(hoof.z, 'hoof has a separate paper layer').toBeGreaterThan(
        figure.hitAt(figure.detail.group, x, 0.13).z + 0.002,
      );
    }
    for (const x of [-0.41, 0.27]) {
      ray.set(figure.detail.group.localToWorld(new THREE.Vector3(x, 0.22, 1)), new THREE.Vector3(0, 0, -1));
      expect(ray.intersectObject(figure.detail.group, true), 'snow shows between paired legs').toHaveLength(0);
    }
  } finally {
    figure.destroy();
  }
});

test('the reindeer head stays joined to the neck through its bow and restores its rest pose', () => {
  const figure = buildReindeer();
  const head = figure.parts.find(part => part.apply === reindeerBow);
  const bodyMesh = figure.detail.group.children.find(child => child.isMesh);
  const ray = new THREE.Raycaster();
  try {
    for (let time = 0; time <= 2.5; time += 0.05) {
      head.apply(head, { time, delta: 1 / 60, distance: 0, reduced: false });
      figure.root.updateMatrixWorld(true);
      ray.set(head.mesh.localToWorld(new THREE.Vector3(-0.08, -0.06, 1)), new THREE.Vector3(0, 0, -1));
      expect(ray.intersectObject(bodyMesh).length, `head joins the neck at ${time}s`).toBeGreaterThan(0);
    }
    head.apply(head, { time: 0.9, delta: 1 / 60, distance: 0, reduced: true });
    expect(head.mesh.rotation.toArray()).toEqual(head.rotation.toArray());
  } finally {
    figure.destroy();
  }
});
