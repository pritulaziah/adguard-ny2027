import { expect, test } from 'vitest';
import * as THREE from 'three';
import { createPaperScenery } from '../scenery/index.ts';
import { PaperAssets } from '../paper/paper-assets.ts';
import { createScalarUniform } from '../paper/paper-materials.ts';
import { CameraRig } from './camera/camera.ts';
import { FinaleFireworks } from './finale/fireworks.ts';
import { precompileView } from './precompile.ts';

/** Meshes that the precompile pass skips, because the camera cannot see them. */
function missedMeshes(scene, camera) {
  const frustum = new THREE.Frustum().setFromProjectionMatrix(
    new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
  );
  const sphere = new THREE.Sphere();
  const missed = [];
  scene.traverse(object => {
    if (!object.isMesh || object.frustumCulled === false) return;
    if (!object.geometry.getAttribute('position')) return;
    object.geometry.computeBoundingSphere();
    sphere.copy(object.geometry.boundingSphere).applyMatrix4(object.matrixWorld);
    if (!frustum.intersectsSphere(sphere)) missed.push(object.name || '(unnamed)');
  });
  return missed;
}

test('the precompile pass covers every mesh in both viewport shapes', () => {
  const assets = new PaperAssets();
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
  const set = createPaperScenery(assets, createScalarUniform(0));
  scene.add(set.scene.group);
  // The fireworks sit near the end of the route with their own transparent
  // material, so a pass that stops short of them stalls the finale.
  const fireworks = new FinaleFireworks(assets, scene, camera, false);

  for (const [width, height] of [
    [1440, 900],
    [390, 844],
  ]) {
    const rig = new CameraRig(camera, false);
    rig.resize(width, height);
    rig.update(1, true, 0, 0);
    precompileView(camera, scene);
    scene.updateMatrixWorld(true);
    expect(missedMeshes(scene, camera), `${width}x${height}`).toEqual([]);
  }

  fireworks.destroy();
  assets.dispose();
});
