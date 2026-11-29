import { expect, test } from 'vitest';
import * as THREE from 'three';
import { CameraRig, BASE_FOV } from './camera.ts';

function setup(reduced = false) {
  const camera = new THREE.PerspectiveCamera(BASE_FOV, 1.6, 0.1, 100);
  const rig = new CameraRig(camera, {}, reduced);
  rig.resize(1440, 900);
  return { camera, rig };
}

test('a short screen widens the view up to the base field of view', () => {
  const { camera, rig } = setup();
  // The tall 1440x900 viewport takes the narrower field of view.
  expect(camera.fov).toBeLessThan(BASE_FOV);

  rig.resize(1440, 360);
  expect(camera.fov).toBeCloseTo(BASE_FOV, 6);
});

test('a camera that is already close lands exactly on its target', () => {
  const { camera, rig } = setup();
  rig.update(1, true, 5, 0);

  // An immediate update lands the camera on the frame the rig asked for.
  const target = camera.position.clone();
  camera.position.copy(target).add(new THREE.Vector3(0.0005, 0, 0));
  rig.update(1 / 60, false, 5, 0);

  expect(rig.distanceToTarget()).toBe(0);
  expect(camera.position.equals(target)).toBe(true);
});

test('the camera settles exactly instead of approaching forever', () => {
  const { camera, rig } = setup();
  rig.update(1, true, 0, 0);
  rig.setPointer(0.6, -0.3);

  for (let frame = 0; frame < 200; frame++) rig.update(1 / 60, false, 0, 0);
  expect(rig.distanceToTarget()).toBe(0);

  const x = camera.position.x;
  rig.update(1 / 60, false, 0, 0);
  expect(camera.position.x).toBe(x);
});
