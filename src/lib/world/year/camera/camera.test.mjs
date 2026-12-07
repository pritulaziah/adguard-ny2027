import { expect, test } from 'vitest';
import * as THREE from 'three';
import { FOREGROUND_Z, GROUND_TOP_Y, JOURNEY_END, ROAD_Z } from '../../route/route.ts';
import { FINALE_MASCOTS, FINALE_MASCOT_Z } from '../../route/finale.ts';
import { CameraRig, BASE_FOV } from './camera.ts';

function setup(reduced = false) {
  const camera = new THREE.PerspectiveCamera(BASE_FOV, 1.6, 0.1, 100);
  const rig = new CameraRig(camera, reduced);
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

/** Where the bottom-centre ray of the frame meets the paper ground. */
function bottomEdgeZ(camera) {
  const point = new THREE.Vector3(0, -1, 0.5).unproject(camera);
  const direction = point.sub(camera.position).normalize();
  return camera.position.z + direction.z * ((GROUND_TOP_Y - camera.position.y) / direction.y);
}

test('the bottom edge of the frame ends at the foreground band', () => {
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
    [320, 568],
    [412, 915],
    [448, 1000],
    [820, 1180],
    [852, 393],
  ]) {
    const camera = new THREE.PerspectiveCamera(BASE_FOV, 1, 0.1, 100);
    const rig = new CameraRig(camera, false);
    rig.resize(width, height);
    rig.update(1, true, 0, 0);

    // The road at z = ROAD_Z stays in the frame, and the bare ground in front of
    // the foreground band does not.
    const z = bottomEdgeZ(camera);
    expect(z, `${width}x${height}`).toBeGreaterThan(0);
    expect(z, `${width}x${height}`).toBeLessThan(FOREGROUND_Z + 1.2);
  }
});

test('the van takes at least a third of a tall phone frame', () => {
  for (const [width, height] of [
    [360, 800],
    [412, 915],
    [448, 1000],
  ]) {
    const { camera, rig } = setup(true);
    rig.resize(width, height);
    rig.update(1, true, 0, 0);
    // The van body spans 1.8 world units at z = ROAD_Z.
    const left = new THREE.Vector3(-0.9, 1, ROAD_Z).project(camera);
    const right = new THREE.Vector3(0.9, 1, ROAD_Z).project(camera);
    expect((right.x - left.x) / 2, `${width}x${height}`).toBeGreaterThanOrEqual(0.35);
  }
});

test('a phone is narrower than a portrait tablet', () => {
  // The top-anchored copy and the phone sky belong to a narrow frame only,
  // because a portrait tablet has room for the sky above the copy.
  for (const [width, height, phone, portrait] of [
    [390, 844, true, true],
    [412, 915, true, true],
    [360, 640, true, true],
    [820, 1180, false, true],
    [1024, 1366, false, true],
    [844, 390, false, false],
    [1440, 900, false, false],
  ]) {
    const { rig } = setup(false);
    rig.resize(width, height);
    expect(rig.phone, `${width}x${height}`).toBe(phone);
    expect(rig.portrait, `${width}x${height}`).toBe(portrait);
  }
});

test('all three finale mascots fit after a phone rotates and returns to portrait', () => {
  const { camera, rig } = setup(true);
  for (const [width, height] of [
    [412, 915],
    [915, 412],
    [412, 915],
  ]) {
    rig.resize(width, height);
    rig.update(1, true, JOURNEY_END, 0);
    for (const x of Object.values(FINALE_MASCOTS)) {
      for (const side of [-0.7, 0.7]) {
        const point = new THREE.Vector3(x + side, 1.6, FINALE_MASCOT_Z).project(camera);
        expect(Math.abs(point.x), `${width}x${height} mascot ${x}`).toBeLessThan(0.95);
        expect(Math.abs(point.y)).toBeLessThan(1);
      }
    }
  }
});
