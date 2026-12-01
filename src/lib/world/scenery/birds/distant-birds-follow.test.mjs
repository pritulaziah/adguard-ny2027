import { expect, test, vi } from 'vitest';
import * as THREE from 'three';
import { buildDistantBirds } from './distant-birds-fixture.mjs';
import { JOURNEY_END } from '../../route/route.ts';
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
