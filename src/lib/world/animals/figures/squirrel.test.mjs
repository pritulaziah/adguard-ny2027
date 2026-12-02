import { expect, test } from 'vitest';
import * as THREE from 'three';
import { PaperAssets } from '../../paper/paper-assets.ts';
import { PaperDetail } from '../../paper/paper-detail.ts';
import { Squirrel } from './squirrel.ts';
import { squirrelAcorn } from '../motions/squirrel-motion.ts';
import { still } from '../../part-motion.ts';

function buildSquirrel() {
  const root = new THREE.Group();
  const assets = new PaperAssets();
  const detail = new PaperDetail(assets, root, 'paper-squirrel', 0, 0, 0);
  const parts = [];
  Squirrel.create(
    {
      assets,
      detail: () => detail,
      animate: (mesh, apply, key) =>
        parts.push({
          mesh,
          key,
          position: mesh.position.clone(),
          rotation: mesh.rotation.clone(),
          scale: mesh.scale.clone(),
          phase: 0,
          startedAt: 0,
          apply,
        }),
    },
    0,
  );
  detail.build();

  const body = root.getObjectByName('squirrel-body');
  const bodyMesh = body.children.find(child => child instanceof THREE.Mesh);
  const acorn = parts.find(part => part.apply === squirrelAcorn);
  if (!bodyMesh || !acorn) throw new Error('the squirrel parts have no meshes');
  return {
    root,
    body,
    bodyMesh,
    acorn,
    parts,
    update(time, reduced = false) {
      squirrelAcorn(acorn, { time, delta: 0.01, reduced, distance: 0 });
      root.updateMatrixWorld(true);
    },
    dispose() {
      root.traverse(object => {
        if (object instanceof THREE.Mesh) object.geometry.dispose();
      });
      assets.dispose();
    },
  };
}

test('the squirrel lifts the joined acorn and paw to its muzzle while its torso stays still', () => {
  const squirrel = buildSquirrel();
  const { body, acorn } = squirrel;
  const rest = body.position.clone();
  const ray = new THREE.Raycaster();
  try {
    expect(squirrel.parts.filter(part => part.apply !== still)).toHaveLength(1);
    expect(squirrel.parts.find(part => part.apply === still)?.mesh, 'the full figure anchors its fact mark').toBe(body);
    expect(acorn.key).toBe('squirrel');
    const mesh = acorn.mesh.children.find(child => child instanceof THREE.Mesh);
    const colors = mesh.geometry.getAttribute('color');
    const palette = new Set();
    for (let i = 0; i < colors.count; i++) palette.add(new THREE.Color().fromBufferAttribute(colors, i).getHexString());
    for (const color of ['ab7d4d', '795e41', 'c98c5e']) expect(palette.has(color), color).toBe(true);

    const muzzle = body.localToWorld(new THREE.Vector3(-0.25, 0.43, 0.14));
    for (const time of [0, 0.5, 1.02, 1.5, 2, 6]) {
      squirrel.update(time);
      expect(body.position.toArray()).toEqual(rest.toArray());
      expect(body.rotation.z).toBe(0);
      // The paw's inner end stays over the chest while the whole cut rises.
      const paw = acorn.mesh.localToWorld(new THREE.Vector3(0.09, 0, 1));
      ray.set(paw, new THREE.Vector3(0, 0, -1));
      expect(ray.intersectObject(squirrel.bodyMesh).length, `paw attachment at ${time}s`).toBeGreaterThan(0);
      const box = new THREE.Box3().setFromObject(acorn.mesh);
      const torsoBox = new THREE.Box3().setFromObject(squirrel.bodyMesh);
      expect(box.min.z - torsoBox.max.z, 'the moving cut stays in front of the muzzle').toBeGreaterThan(0.002);
    }
    squirrel.update(1.02);
    const raised = acorn.mesh.localToWorld(new THREE.Vector3(-0.1, 0.17, 0));
    expect(Math.hypot(raised.x - muzzle.x, raised.y - muzzle.y)).toBeLessThan(0.09);
    squirrel.update(5);
    expect(acorn.mesh.position.toArray()).toEqual(acorn.position.toArray());
    squirrel.update(1.02);
    squirrel.update(1.02, true);
    expect(acorn.mesh.position.toArray()).toEqual(acorn.position.toArray());
  } finally {
    squirrel.dispose();
  }
});

test('the squirrel tail bakes into the fixed torso with two separated visible paper layers', () => {
  const squirrel = buildSquirrel();
  const vertices = squirrel.bodyMesh.geometry.attributes.position;
  const colors = squirrel.bodyMesh.geometry.attributes.color;
  const base = new THREE.Box3();
  const face = new THREE.Box3();
  const ray = new THREE.Raycaster();
  const point = new THREE.Vector3();
  try {
    let meshes = 0;
    squirrel.root.traverse(object => {
      if (object instanceof THREE.Mesh) meshes++;
    });
    expect(meshes, 'the fixed tail leaves room for the acorn within the original mesh count').toBe(3);
    squirrel.update(0);
    for (let i = 0; i < vertices.count; i++) {
      point.fromBufferAttribute(vertices, i);
      const color = new THREE.Color().fromBufferAttribute(colors, i).getHexString();
      if (color === 'b96f44' && point.z < 0) base.expandByPoint(point);
      if (color === 'cc8753') face.expandByPoint(point);
    }
    expect(base.min.z).toBeCloseTo(-0.066);
    expect(base.max.z).toBeCloseTo(-0.026);
    expect(face.min.z - base.max.z, 'the raised tail face has a real paper gap').toBeCloseTo(0.002);
    expect(face.max.z, 'the tail stays behind the torso').toBeLessThan(-0.0019);
    expect(base.max.x, 'the curl extends beside the torso').toBeGreaterThan(0.7);
    expect(base.max.y, 'the tall curl keeps its silhouette').toBeGreaterThan(1.1);

    const rootPoint = squirrel.body.localToWorld(new THREE.Vector3(0.1, -0.15, 1));
    ray.set(rootPoint, new THREE.Vector3(0, 0, -1));
    const rootColors = ray
      .intersectObject(squirrel.bodyMesh)
      .map(hit => new THREE.Color().fromBufferAttribute(colors, hit.face.a).getHexString());
    expect(rootColors, 'the tail root overlaps the fixed torso').toContain('c18050');
    expect(rootColors, 'the tail root remains under the torso').toContain('b96f44');

    let visible = false;
    for (let x = 0.3; x < 0.8; x += 0.05) {
      for (let y = 0.4; y < 1.1; y += 0.05) {
        const origin = squirrel.body.localToWorld(new THREE.Vector3(x, y, 1));
        ray.set(origin, new THREE.Vector3(0, 0, -1));
        const hit = ray.intersectObject(squirrel.bodyMesh)[0];
        if (hit && new THREE.Color().fromBufferAttribute(colors, hit.face.a).getHexString() === 'cc8753')
          visible = true;
      }
    }
    expect(visible, 'the front tail cut remains visible beside the body').toBe(true);
  } finally {
    squirrel.dispose();
  }
});
