import { expect, test } from 'vitest';
import * as THREE from 'three';
import { PaperAssets } from '../../paper/paper-assets.ts';
import { createScalarUniform } from '../../paper/paper-materials.ts';
import { createPaperScenery } from '../index.ts';
import { ROAD_Z } from '../../route/route.ts';
import { disposeSceneResources } from '../../year/dispose-scene.ts';

test('all mascot sprites and shadows stay on the far side of the whole road lane', () => {
  const assets = new PaperAssets();
  const scenery = createPaperScenery(assets, createScalarUniform(0));
  scenery.scene.group.updateMatrixWorld(true);
  try {
    for (const name of ['agnar', 'tengu', 'diana']) {
      const sprite = scenery.scene.group.getObjectByName(`paper-mascot-${name}`);
      const shadow = scenery.scene.group.getObjectByName(`paper-mascot-${name}-shadow`);
      expect(sprite.position.z).toBeLessThanOrEqual(-2);
      for (const object of [sprite, shadow]) {
        const box = new THREE.Box3().setFromObject(object);
        expect(box.max.z, `${name} stays behind the back edge of the road`).toBeLessThan(ROAD_Z - 0.5);
      }
    }
  } finally {
    for (const birds of scenery.birds) birds.destroy();
    disposeSceneResources(scenery.scene.group, resource => assets.owns(resource));
    assets.dispose();
  }
});
