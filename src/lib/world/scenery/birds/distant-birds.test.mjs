import { expect, test, vi } from 'vitest';
import * as THREE from 'three';
import { buildDistantBirds } from './distant-birds-fixture.mjs';
import { JOURNEY_END, stopX } from '../../route/route.ts';
import { SEASON_BORDERS, seasonAt } from '../../route/seasons.ts';
import { CameraRig } from '../../year/camera/camera.ts';
import { PartFrames } from '../../year/part-frames.ts';

const FRAME = 1 / 60;
const SHAPES = [
  ['landscape', 1440, 900],
  ['portrait', 390, 844],
  ['wide', 2560, 1080],
];

function visibleSeason(parts, distance) {
  const visible = parts.filter(part => part.mesh.visible);
  expect(visible, `one flock at route distance ${distance}`).toHaveLength(1);
  const season = visible[0].mesh.userData.distantBirds;
  expect(season.season).toBe(seasonAt(distance));
  return season;
}

function screenBirds(season, camera) {
  const matrix = new THREE.Matrix4();
  const point = new THREE.Vector3();
  const scale = new THREE.Vector3();
  const members = season.flights.flatMap(flight => flight.members);
  return members.map((member, bird) => {
    season.bodies.getMatrixAt(bird, matrix);
    scale.setFromMatrixScale(matrix);
    expect(scale.x, 'the flock keeps full scale').toBeCloseTo(member.size, 5);
    point.setFromMatrixPosition(matrix).applyMatrix4(season.bodies.matrixWorld).project(camera);
    return { x: point.x, y: point.y };
  });
}

function leadPosition(season) {
  const matrix = new THREE.Matrix4();
  season.bodies.getMatrixAt(0, matrix);
  return new THREE.Vector3().setFromMatrixPosition(matrix.premultiply(season.bodies.matrixWorld));
}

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
    [stopX(5), 'stork'],
    [stopX(6), 'stork'],
    [stopX(7), 'goose'],
    [stopX(8), 'goose'],
    [stopX(9), 'goose'],
    [stopX(10), 'bullfinch'],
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
            ? [stopX(4), stopX(6)]
            : data.season === 'autumn'
              ? [stopX(7), stopX(9)]
              : [stopX(10), stopX(10) + 6];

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

test.each(SHAPES)('the flock stays in the %s frame throughout both route directions', (_name, width, height) => {
  for (const reduced of [false, true]) {
    const { root, parts } = buildDistantBirds();
    const camera = new THREE.PerspectiveCamera();
    const rig = new CameraRig(camera, reduced);
    rig.resize(width, height);
    const frames = new PartFrames();
    let time = 0;
    for (const speed of [6, 14])
      for (const direction of [1, -1]) {
        const stride = speed * FRAME;
        for (let step = 0; step <= Math.ceil(JOURNEY_END / stride); step++) {
          const travel = Math.min(JOURNEY_END, step * stride);
          const distance = direction > 0 ? travel : JOURNEY_END - travel;
          time += FRAME;
          frames.update(parts, time, FRAME, reduced, distance, direction * speed);
          rig.update(FRAME, true, distance, direction * speed);
          root.updateMatrixWorld(true);
          const birds = screenBirds(visibleSeason(parts, distance), camera);
          expect(
            birds.some(bird => Math.abs(bird.x) < 1 && Math.abs(bird.y) < 1),
            `birds stay in view at ${distance}`,
          ).toBe(true);
        }
      }
  }
});

test('season changes keep one flight clock and advance it only once per frame', () => {
  const { root, parts } = buildDistantBirds();
  const flight = parts[0].mesh.userData.distantBirds.flights[0];
  const control = buildDistantBirds().parts[0].mesh.userData.distantBirds.flights[0];
  for (const part of parts) {
    expect(part.mesh.userData.distantBirds.flights).toHaveLength(1);
    expect(part.mesh.userData.distantBirds.flights[0]).toBe(flight);
    expect(flight.members).toHaveLength(3);
  }
  const frames = new PartFrames();
  const advance = vi.spyOn(flight, 'update');
  let time = 0;
  for (const border of Object.values(SEASON_BORDERS))
    for (const direction of [1, -1]) {
      const before = border - direction * 0.0001;
      const after = border + direction * 0.0001;
      time += FRAME;
      frames.update(parts, time, FRAME, false, before, direction * 6);
      control.update(FRAME, before, direction * 6, false);
      root.updateMatrixWorld(true);
      const position = leadPosition(visibleSeason(parts, before));
      const clock = flight.runtime.beatClock;
      const orbit = flight.runtime.orbitAngle;
      const pose = flight.samplePose(flight.members[0], time, before, 1, false);
      const controlBefore = control.samplePose(control.members[0], time, before, 1, false);
      advance.mockClear();
      time += FRAME;
      frames.update(parts, time, FRAME, false, after, direction * 6);
      control.update(FRAME, after, direction * 6, false);
      root.updateMatrixWorld(true);
      const next = flight.samplePose(flight.members[0], time, after, 1, false);
      const expected = control.samplePose(control.members[0], time, after, 1, false);
      expect(advance).toHaveBeenCalledTimes(1);
      expect(
        leadPosition(visibleSeason(parts, after)).distanceTo(position),
        'the rendered position remains continuous',
      ).toBeLessThan(0.15);
      expect(flight.runtime.beatClock).toBeGreaterThan(clock);
      expect(flight.runtime.beatClock - clock).toBeLessThan(FRAME * 3);
      expect(flight.runtime.orbitAngle).toBeGreaterThan(orbit);
      expect(Math.abs(next.x - pose.x), 'position stays continuous at the species change').toBeLessThan(0.1);
      expect(Math.abs(next.y - pose.y)).toBeLessThan(0.1);
      expect(Math.abs(next.z - pose.z)).toBeLessThan(0.1);
      expect(next, 'the species change matches an uninterrupted reference flight').toEqual(expected);
      expect(next.flap - pose.flap, 'the wingbeat keeps its phase').toBeCloseTo(expected.flap - controlBefore.flap, 14);
      expect(Math.abs(Math.atan2(Math.sin(next.yaw - pose.yaw), Math.cos(next.yaw - pose.yaw)))).toBeLessThan(0.2);
    }
});

test('crossing distant seasons cannot leave an old species visible', () => {
  const { parts } = buildDistantBirds();
  const frames = new PartFrames();
  for (const distance of [0, JOURNEY_END, 0, JOURNEY_END / 2, JOURNEY_END, 0]) {
    frames.update(parts, 1, FRAME, false, distance, 0);
    visibleSeason(parts, distance);
  }
});
