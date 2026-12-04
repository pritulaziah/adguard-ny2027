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

test('the beehive roof is a full-depth 2.5D dark timber gable overhanging the cream inset', () => {
  const hive = buildBeehive();
  try {
    const layers = zRangeByColor(hive.roofMesh);
    const cream = layers.get(CREAM);
    const timber = layers.get('#795337');
    const ridge = layers.get('#63422b');

    expect(cream, 'cream gable inset').toBeDefined();
    expect(timber, 'dark timber gable roof').toBeDefined();
    expect(ridge, 'full-depth ridge cap').toBeDefined();
    expect(layers.has('#6a8f6a'), 'old sage roof removed').toBe(false);
    expect(layers.has('#7fa37a'), 'old sage gable removed').toBe(false);

    expect(cream.max - cream.min, 'cream gable matches full box depth').toBeCloseTo(0.36, 5);
    expect(timber.min, 'roof overhangs behind the gable').toBeLessThan(cream.min - 0.04);
    expect(timber.max, 'roof overhangs in front of the gable').toBeGreaterThan(cream.max + 0.04);
    expect(ridge.max - ridge.min, 'ridge cap spans the full roof depth').toBeGreaterThanOrEqual(
      timber.max - timber.min,
    );
  } finally {
    hive.dispose();
  }
});

test('the beehive has 2.5D honey boxes with wrap-around seams and front details clear of the face', () => {
  const hive = buildBeehive();
  const ray = new THREE.Raycaster();
  try {
    const standLayers = zRangeByColor(hive.stand);
    const seam = standLayers.get('#c59c48');
    const entrance = standLayers.get('#4c3a2b');
    const landing = standLayers.get('#b58d52');
    const emblem = standLayers.get('#d99a3a');

    for (const tierColor of ['#e3be63', '#ecd077', '#e5c368']) {
      const tier = standLayers.get(tierColor);
      expect(tier.max - tier.min, `${tierColor} has 2.5D box depth`).toBeCloseTo(0.36, 5);
      expect(seam.min, `seam wraps behind ${tierColor}`).toBeLessThan(tier.min);
      expect(seam.max, `seam wraps in front of ${tierColor}`).toBeGreaterThan(tier.max);
      expect(entrance.min - tier.max, 'entrance clears front face').toBeGreaterThanOrEqual(0.002 - 1e-6);
      expect(emblem.min - tier.max, 'emblem clears front face').toBeGreaterThanOrEqual(0.002 - 1e-6);
    }
    expect(landing.min - entrance.max, 'landing board clears entrance').toBeGreaterThanOrEqual(0.002 - 1e-6);

    const colors = hive.stand.geometry.attributes.color;
    for (const y of [0.53, 0.75]) {
      const origin = hive.detail.group.localToWorld(new THREE.Vector3(0.2, y, 1));
      ray.set(origin, new THREE.Vector3(0, 0, -1));
      const hit = ray.intersectObject(hive.stand)[0];
      expect(hit, `front ray hits seam at y=${y}`).toBeDefined();
      const hex = '#' + new THREE.Color().fromBufferAttribute(colors, hit.face.a).getHexString();
      expect(hex).toBe('#c59c48');
    }
  } finally {
    hive.dispose();
  }
});
