import { expect, test } from 'vitest';
import * as THREE from 'three';
import { createPaperScenery } from './index.ts';
import { PaperAssets } from '../paper/paper-assets.ts';
import { createScalarUniform } from '../paper/paper-materials.ts';
import { ROAD_Z, stopX } from '../route/route.ts';
import { disposeSceneResources } from '../year/dispose-scene.ts';

test('meadow flowers and woodland floor leave the relocated road lane clear', () => {
  const assets = new PaperAssets();
  const set = createPaperScenery(assets, createScalarUniform(0));
  const plants = ['spring-meadow-cluster', 'summer-meadow-cluster', 'autumn-forest-floor'];
  try {
    set.scene.group.updateMatrixWorld(true);
    for (const name of plants) {
      for (const plant of set.scene.group.getObjectsByProperty('name', name)) {
        const box = new THREE.Box3().setFromObject(plant);
        expect(
          box.max.z < ROAD_Z - 0.45 || box.min.z > ROAD_Z + 0.45,
          `${name} at x=${plant.position.x} leaves the road lane clear`,
        ).toBe(true);
      }
    }
    const bear = set.scene.group.getObjectByName('paper-bear');
    const bales = set.scene.group.getObjectsByProperty('name', 'summer-hay-bale');
    expect(bales).toHaveLength(2);
    for (const stop of [4, 6]) {
      expect(
        bales.filter(bale => Math.abs(bale.position.x - stopX(stop)) < 5),
        `one bale at stop ${stop}`,
      ).toHaveLength(1);
    }
    const sheep = set.scene.group.getObjectByName('paper-sheep');
    expect(
      bales.some(bale => Math.abs(bale.position.x - sheep.position.x) < 1.5),
      'hay beside the sheep',
    ).toBe(true);
    for (const bale of bales) {
      expect(bale.position.x, 'hay stays away from the bear and hive').toBeLessThan(bear.position.x - 3);
      const box = new THREE.Box3().setFromObject(bale);
      expect(box.max.z, 'hay stays behind the road').toBeLessThan(ROAD_Z - 0.45);
    }
    for (const fence of set.scene.group.getObjectsByProperty('name', 'summer-wooden-fence')) {
      const box = new THREE.Box3().setFromObject(fence);
      expect(box.max.z, 'the meadow fence stays behind the bear').toBeLessThan(bear.position.z - 0.1);
    }
  } finally {
    for (const birds of set.birds) birds.destroy();
    disposeSceneResources(set.scene.group, resource => assets.owns(resource));
    assets.dispose();
  }
});
