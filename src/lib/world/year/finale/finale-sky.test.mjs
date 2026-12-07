import { expect, test } from 'vitest';
import * as THREE from 'three';
import { PaperAssets } from '../../paper/paper-assets.ts';
import { JourneyMotion, JOURNEY_END, FINALE_TRIGGER, ROAD_Z } from '../../route/route.ts';
import { buildDistantBirds } from '../../scenery/birds/distant-birds-fixture.mjs';
import { CameraRig } from '../camera/camera.ts';
import { FinaleStage } from './finale-stage.ts';

const FRAME = 1 / 60;

function winterEndBirds() {
  const part = buildDistantBirds().parts.find(entry => entry.mesh.userData.distantBirds.season === 'winter-end');
  const season = part.mesh.userData.distantBirds;
  return { part, season, flight: season.flights[0] };
}

function finaleWorld(width, height, reduced = false) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera();
  const rig = new CameraRig(camera, reduced);
  rig.resize(width, height);
  rig.update(1, true, JOURNEY_END, 0);
  const stage = new FinaleStage(new PaperAssets(), scene, camera, rig, reduced);
  const motion = new JourneyMotion();
  motion.seek(JOURNEY_END);
  return { camera, rig, stage, motion };
}

function restAtFinale(part, seconds = 0.5) {
  for (let time = FRAME; time <= seconds; time += FRAME) {
    part.apply(part, { time, delta: FRAME, reduced: false, distance: JOURNEY_END, speed: 0, departure: 0 });
  }
}

function onScreen(camera, flight, season, time) {
  const point = new THREE.Vector3();
  return flight.members.map(member => {
    const pose = flight.samplePose(member, time, JOURNEY_END, 1, false, season.dorsalTilt);
    point.set(pose.x, pose.y, pose.z).project(camera);
    return point.x;
  });
}

test.each([
  ['landscape', 1440, 900],
  ['portrait', 420, 820],
])('the sky birds leave the %s frame with the departing van', (_shape, width, height) => {
  const { camera, rig, stage, motion } = finaleWorld(width, height);
  const { part, season, flight } = winterEndBirds();
  restAtFinale(part);

  // Before the handoff the flock circles inside the frame.
  for (const x of onScreen(camera, flight, season, 0.5)) {
    expect(Math.abs(x), 'the flock stays in view before the van leaves').toBeLessThan(1);
  }

  let departure = 0;
  let yawWhileLeaving = null;
  let time = 0.5;
  for (let frame = 0; frame < 60 * 8; frame++) {
    time += FRAME;
    departure = stage.update(FRAME, motion, true, rig.portrait);
    part.apply(part, { time, delta: FRAME, reduced: false, distance: JOURNEY_END, speed: 0, departure });
    if (yawWhileLeaving === null && departure > 5) {
      const pose = flight.samplePose(flight.members[0], time, JOURNEY_END, 1, false, season.dorsalTilt);
      yawWhileLeaving = pose.yaw;
    }
  }

  expect(departure, 'the van leaves the last stop').toBeGreaterThan(5);
  expect(Math.abs(yawWhileLeaving), 'the flock turns into its flight').toBeLessThan(0.4);
  for (const x of onScreen(camera, flight, season, time)) {
    expect(x, 'every bird clears the right edge').toBeGreaterThan(1);
  }
});

test('reduced motion sends the flock off the frame at once', () => {
  const { camera, rig, stage, motion } = finaleWorld(1440, 900, true);
  const { part, season, flight } = winterEndBirds();
  part.apply(part, { time: FRAME, delta: FRAME, reduced: true, distance: JOURNEY_END, speed: 0 });

  const departure = stage.update(FRAME, motion, true, rig.portrait);
  part.apply(part, { time: 2 * FRAME, delta: FRAME, reduced: true, distance: JOURNEY_END, speed: 0, departure });

  expect(departure, 'reduced motion moves the van off the frame').toBeGreaterThan(5);
  for (const x of onScreen(camera, flight, season, 2 * FRAME)) {
    expect(x, 'every bird clears the right edge').toBeGreaterThan(1);
  }
});

test.each([
  [1440, 900],
  [390, 844],
  [2560, 900],
])('reduced motion clears the van at the early handoff in %ix%i', (width, height) => {
  const { camera, rig, stage } = finaleWorld(width, height, true);
  const motion = new JourneyMotion();
  motion.seek(FINALE_TRIGGER);
  rig.update(1, true, FINALE_TRIGGER, 0);
  const offset = stage.update(0, motion, false, rig.portrait);
  const rear = new THREE.Vector3(FINALE_TRIGGER + offset - 0.99, 0.61, ROAD_Z + 0.016).project(camera);
  expect(rear.x, 'the rear outlet is outside the view on the first reduced-motion frame').toBeGreaterThan(1);
  stage.destroy();
});
