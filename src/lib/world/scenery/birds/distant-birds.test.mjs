import { expect, test } from 'vitest';
import * as THREE from 'three';
import { buildDistantBirds } from './distant-birds-fixture.mjs';
import { JOURNEY_END, stopX } from '../../route/route.ts';
import { seasonAt } from '../../route/seasons.ts';
import { CameraRig } from '../../year/camera/camera.ts';

test('each season has exactly one bird species with no empty route interval', () => {
  const { parts } = buildDistantBirds();
  expect(parts).toHaveLength(5);
  expect(parts.map(part => [part.mesh.userData.distantBirds.season, part.mesh.userData.distantBirds.species])).toEqual([
    ['winter-start', 'bullfinch'],
    ['spring', 'swallow'],
    ['summer', 'stork'],
    ['autumn', 'goose'],
    ['winter-end', 'bullfinch'],
  ]);

  for (let distance = 0; distance <= JOURNEY_END; distance += 0.5) {
    const visible = [];
    for (const part of parts) {
      part.apply(part, { time: 4, delta: 1 / 60, reduced: false, distance, speed: 0 });
      if (part.mesh.visible) visible.push(part.mesh.userData.distantBirds.species);
    }
    expect(visible, `one species remains visible at x=${distance}`).toHaveLength(1);
    expect(parts.find(part => part.mesh.visible).mesh.userData.distantBirds.season).toBe(seasonAt(distance));
  }

  // Every story stop has its single matching seasonal species visible.
  const stopExpectations = [
    [stopX(0), 'bullfinch'],
    [stopX(1), 'bullfinch'],
    [stopX(2), 'swallow'],
    [stopX(3), 'swallow'],
    [stopX(4), 'stork'],
    [stopX(5), 'goose'],
    [stopX(6), 'goose'],
    [stopX(7), 'bullfinch'],
  ];
  for (const [distance, species] of stopExpectations) {
    const visible = [];
    for (const part of parts) {
      part.apply(part, { time: 4, delta: 1 / 60, reduced: false, distance, speed: 0 });
      if (part.mesh.visible) visible.push(part.mesh.userData.distantBirds.species);
    }
    expect(visible, `stop at ${distance} shows only ${species}`).toEqual([species]);
  }
});

test('all four seasonal species have distinct 3D paper silhouettes inside the camera view', () => {
  const { parts } = buildDistantBirds();
  const camera = new THREE.PerspectiveCamera();
  const rig = new CameraRig(camera, false);
  rig.resize(1440, 900);
  const point = new THREE.Vector3();
  const signatures = new Map();

  for (const part of parts) {
    const data = part.mesh.userData.distantBirds;
    expect(data.bodies).toBeInstanceOf(THREE.InstancedMesh);
    expect(data.leftWings).toBeInstanceOf(THREE.InstancedMesh);
    expect(data.rightWings).toBeInstanceOf(THREE.InstancedMesh);

    const bodyBox = new THREE.Box3().setFromBufferAttribute(data.bodies.geometry.getAttribute('position'));
    const bodySize = bodyBox.getSize(new THREE.Vector3());
    const wingBox = new THREE.Box3().setFromBufferAttribute(data.rightWings.geometry.getAttribute('position'));
    const wingSize = wingBox.getSize(new THREE.Vector3());
    expect(bodySize.x, `${data.species} body length`).toBeGreaterThan(1.0);
    expect(bodySize.z, `${data.species} 3D tail width`).toBeGreaterThan(0.18);
    if (data.species === 'bullfinch') {
      expect(bodySize.x, 'bullfinch has long avian body and tail').toBeGreaterThan(1.3);
      expect(wingSize.z / wingSize.x, 'bullfinch wing is sleek and swept, not rounded').toBeGreaterThan(2.1);
      expect(data.dorsalTilt, 'bullfinch keeps a clear side profile').toBeLessThan(0.22);
    }
    signatures.set(
      data.species,
      `${bodySize.x.toFixed(2)}:${bodySize.z.toFixed(2)}:${wingSize.x.toFixed(2)}:${wingSize.z.toFixed(2)}`,
    );

    const bodyColors = data.bodies.geometry.getAttribute('color');
    const uniqueTones = new Set();
    for (let i = 0; i < bodyColors.count; i += 6) {
      uniqueTones.add(
        `${bodyColors.getX(i).toFixed(2)},${bodyColors.getY(i).toFixed(2)},${bodyColors.getZ(i).toFixed(2)}`,
      );
    }
    expect(uniqueTones.size, `${data.species} layered paper tones`).toBeGreaterThanOrEqual(3);

    const testDistances =
      data.season === 'winter-start'
        ? [stopX(0), stopX(1)]
        : data.season === 'spring'
          ? [stopX(2), stopX(3)]
          : data.season === 'summer'
            ? [stopX(4)]
            : data.season === 'autumn'
              ? [stopX(5), stopX(6)]
              : [stopX(7), stopX(7) + 6];

    for (const distance of testDistances) {
      rig.update(1, true, distance, 0);
      part.apply(part, { time: 0, delta: 1 / 60, reduced: false, distance, speed: 0 });
      for (const flight of data.flights) {
        for (const member of flight.members) {
          for (let step = 0; step < 30; step++) {
            const t = step * 0.6;
            part.apply(part, { time: t, delta: 0.05, reduced: false, distance, speed: 0 });
            const pose = flight.samplePose(member, t, distance, 1, false);
            if (pose.scale === 0) continue;
            point.set(pose.x, pose.y, pose.z).project(camera);
            expect(Math.abs(point.x), `${data.season} stays in view at d=${distance}`).toBeLessThan(1);
            expect(pose.y, `${data.season} above peaks`).toBeGreaterThan(4.8);
            if (data.season === 'summer') {
              expect(pose.y, 'summer storks stay below the sun disc').toBeLessThan(7.1);
            }
            if (data.season === 'winter-start' || data.season === 'winter-end') {
              expect(pose.y, 'winter bullfinches stay below moons and stars').toBeLessThan(7.5);
            }
          }
        }
      }
    }
  }

  expect(new Set(signatures.values()).size).toBe(4);
});
