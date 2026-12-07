import { expect, test } from 'vitest';
import * as THREE from 'three';
import { PaperAssets } from '../../paper/paper-assets.ts';
import { PaperDetail } from '../../paper/paper-detail.ts';
import { CREAM } from '../../paper/paper-colors.ts';
import { Beehive } from './beehive.ts';

function buildBeehive() {
  const root = new THREE.Group();
  const assets = new PaperAssets();
  const detail = Beehive.create(
    {
      assets,
      detail: (name, at) => new PaperDetail(assets, root, name, at.x, 0, at.z, at.scale ?? 1),
      animate: () => {},
    },
    0,
    0,
  ).detail;
  const stand = detail.build();
  const roof = detail.group.getObjectByName('beehive-roof');
  const roofMesh = roof?.children.find(child => child instanceof THREE.Mesh);
  if (!stand || !roof || !roofMesh) throw new Error('the beehive has no stand or roof mesh');
  root.updateMatrixWorld(true);

  return {
    root,
    detail,
    stand,
    roof,
    roofMesh,
    dispose() {
      root.traverse(object => {
        if (object instanceof THREE.Mesh) object.geometry.dispose();
      });
      assets.dispose();
    },
  };
}

function zRangeByColor(mesh) {
  const positions = mesh.geometry.attributes.position;
  const colors = mesh.geometry.attributes.color;
  const ranges = new Map();
  for (let i = 0; i < positions.count; i++) {
    const hex = '#' + new THREE.Color().fromBufferAttribute(colors, i).getHexString();
    const z = positions.getZ(i);
    const current = ranges.get(hex);
    if (current) {
      current.min = Math.min(current.min, z);
      current.max = Math.max(current.max, z);
    } else {
      ranges.set(hex, { min: z, max: z });
    }
  }
  return ranges;
}

test('the hive uses a thin sage roof over a separate cream paper gable', () => {
  const hive = buildBeehive();
  try {
    const layers = zRangeByColor(hive.roofMesh);
    const cream = layers.get(CREAM);
    const roof = layers.get('#6a8f6a');
    expect(cream).toBeDefined();
    expect(roof).toBeDefined();
    expect(cream.max - cream.min).toBeCloseTo(0.024, 6);
    expect(roof.max - roof.min).toBeCloseTo(0.018, 6);
    expect(roof.min - cream.max).toBeGreaterThanOrEqual(0.002 - 1e-6);
    hive.roofMesh.geometry.computeBoundingBox();
    expect(hive.roofMesh.geometry.boundingBox.getSize(new THREE.Vector3()).z).toBeLessThan(0.05);
  } finally {
    hive.dispose();
  }
});

test('thin hive tiers, seams, and front details retain clear paper depth bands', () => {
  const hive = buildBeehive();
  try {
    const layers = zRangeByColor(hive.stand);
    const seam = layers.get('#c59c48');
    const entrance = layers.get('#4c3a2b');
    const landing = layers.get('#b58d52');
    const emblem = layers.get('#d99a3a');
    for (const color of ['#e3be63', '#ecd077', '#e5c368']) {
      const tier = layers.get(color);
      expect(tier.max - tier.min).toBeCloseTo(0.028, 6);
      expect(seam.min - tier.max).toBeGreaterThanOrEqual(0.002 - 1e-6);
      expect(entrance.min - seam.max).toBeGreaterThanOrEqual(0.002 - 1e-6);
      expect(emblem.min - seam.max).toBeGreaterThanOrEqual(0.002 - 1e-6);
    }
    expect(landing.min - entrance.max).toBeGreaterThanOrEqual(0.002 - 1e-6);
    const size = new THREE.Box3().setFromObject(hive.root).getSize(new THREE.Vector3());
    expect(size.z, 'the complete hive remains a paper figure').toBeLessThan(0.3);
  } finally {
    hive.dispose();
  }
});
