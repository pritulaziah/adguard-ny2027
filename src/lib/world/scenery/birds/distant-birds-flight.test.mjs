import { expect, test, vi } from 'vitest';
import * as THREE from 'three';
import { buildDistantBirds } from './distant-birds-fixture.mjs';
import { Wingbeat } from '../../birds/wingbeat.ts';
import { createPaperScenery } from '../index.ts';
import { PaperAssets } from '../../paper/paper-assets.ts';
import { createScalarUniform } from '../../paper/paper-materials.ts';
import { PART_KINDS } from '../../part-motion.ts';
import { stopX } from '../../route/route.ts';

test('soaring birds fly along with forward and backward scroll and settle when stopped', () => {
  const { parts } = buildDistantBirds();
  const spring = parts.find(entry => entry.mesh.userData.distantBirds.season === 'spring');
  const flight = spring.mesh.userData.distantBirds.flights[0];

  // Enter Spring at Stop 2.
  spring.apply(spring, { time: 0, delta: 1 / 60, reduced: false, distance: stopX(2), speed: 0 });
  const startFocus = flight.runtime.focusX;
  const startOrbit = flight.runtime.orbitAngle;

  // Scroll forward from Stop 2 toward Stop 3.
  let t = 0;
  for (let i = 1; i <= 60; i++) {
    t = i / 30;
    const d = THREE.MathUtils.lerp(stopX(2), stopX(3), i / 60);
    spring.apply(spring, { time: t, delta: 1 / 30, reduced: false, distance: d, speed: 6.3 });
  }
  const forwardFocus = flight.runtime.focusX;
  const forwardOrbit = flight.runtime.orbitAngle;
  expect(forwardFocus, 'birds glide rightward with forward scroll').toBeGreaterThan(startFocus + 4);
  expect(forwardOrbit - startOrbit, 'orbit advances actively while scrolling').toBeGreaterThan(1.5);
  expect(flight.runtime.surge, 'scrolling triggers active flight surge').toBeGreaterThan(0.6);

  // Stop scrolling at Stop 3 and let the surge settle back to calm gliding.
  for (let i = 1; i <= 120; i++) {
    t += 1 / 30;
    spring.apply(spring, { time: t, delta: 1 / 30, reduced: false, distance: stopX(3), speed: 0 });
  }
  expect(flight.runtime.surge).toBeLessThan(0.02);

  // Scroll backward toward Stop 2: birds glide smoothly back with the reader.
  for (let i = 1; i <= 60; i++) {
    t += 1 / 30;
    const d = THREE.MathUtils.lerp(stopX(3), stopX(2), i / 60);
    spring.apply(spring, { time: t, delta: 1 / 30, reduced: false, distance: d, speed: -6.3 });
  }
  expect(flight.runtime.focusX, 'birds glide leftward with backward scroll').toBeLessThan(forwardFocus - 3);
  expect(Number.isFinite(flight.runtime.yaw)).toBe(true);
});

test('autumn geese fly continuously across autumn screens without mid-season resets', () => {
  const idle = buildDistantBirds().parts.find(entry => entry.mesh.userData.distantBirds.season === 'autumn');
  const scrolled = buildDistantBirds().parts.find(entry => entry.mesh.userData.distantBirds.season === 'autumn');

  let prevX = -Infinity;
  for (let i = 0; i < 66; i++) {
    const t = i / 30;
    const d = THREE.MathUtils.lerp(stopX(5), stopX(6), i / 65);
    idle.apply(idle, { time: t, delta: 1 / 30, reduced: false, distance: stopX(5), speed: 0 });
    scrolled.apply(scrolled, { time: t, delta: 1 / 30, reduced: false, distance: d, speed: 5.8 });

    const scrollData = scrolled.mesh.userData.distantBirds;
    const scrollFlock = scrollData.flights[0];
    const leadPose = scrollFlock.samplePose(scrollFlock.members[0], t, d, 1, false, scrollData.dorsalTilt);
    expect(scrolled.mesh.visible, `autumn visible at step ${i}`).toBe(true);
    expect(leadPose.scale, `no mid-season fade at step ${i}`).toBeCloseTo(scrollFlock.members[0].size, 3);
    expect(scrollFlock.runtime.flockX, `monotonic forward flight at step ${i}`).toBeGreaterThan(prevX);
    prevX = scrollFlock.runtime.flockX;
  }

  const idleFlock = idle.mesh.userData.distantBirds.flights[0];
  const scrollFlock = scrolled.mesh.userData.distantBirds.flights[0];
  expect(scrollFlock.runtime.flockX, 'scrolling forward carries the flock across autumn').toBeGreaterThan(
    idleFlock.runtime.flockX + 6,
  );
  expect(Math.abs(scrollFlock.runtime.flockX - stopX(6)), 'flock stays framed over Stop 6').toBeLessThan(3.5);

  // Pausing to read at Stop 5 and then scrolling to Stop 6 keeps one unbroken flight.
  const paused = buildDistantBirds().parts.find(entry => entry.mesh.userData.distantBirds.season === 'autumn');
  const pausedData = paused.mesh.userData.distantBirds;
  const pausedFlock = pausedData.flights[0];
  let pt = 0;
  let lastPausedX = -Infinity;
  for (let i = 0; i < 450; i++) {
    pt += 1 / 30;
    paused.apply(paused, { time: pt, delta: 1 / 30, reduced: false, distance: stopX(5), speed: 0 });
    expect(pausedFlock.runtime.flockX).toBeGreaterThan(lastPausedX);
    lastPausedX = pausedFlock.runtime.flockX;
  }
  for (let i = 1; i <= 66; i++) {
    pt += 1 / 30;
    const d = THREE.MathUtils.lerp(stopX(5), stopX(6), i / 66);
    paused.apply(paused, { time: pt, delta: 1 / 30, reduced: false, distance: d, speed: 5.8 });
    const pose = pausedFlock.samplePose(pausedFlock.members[0], pt, d, 1, false, pausedData.dorsalTilt);
    expect(pose.scale).toBeCloseTo(pausedFlock.members[0].size, 3);
    expect(pausedFlock.runtime.flockX).toBeGreaterThan(lastPausedX);
    lastPausedX = pausedFlock.runtime.flockX;
  }
  expect(Math.abs(pausedFlock.runtime.flockX - stopX(6)), 'reader catches up to same flock at Stop 6').toBeLessThan(
    3.5,
  );

  // Reduced motion keeps the flock visible and stationary across time.
  const reduced = buildDistantBirds().parts.find(entry => entry.mesh.userData.distantBirds.season === 'autumn');
  reduced.apply(reduced, { time: 0, delta: 1 / 60, reduced: true, distance: stopX(5), speed: 0 });
  expect(reduced.mesh.visible).toBe(true);
  const data = reduced.mesh.userData.distantBirds;
  const firstBody = new THREE.Matrix4();
  const laterBody = new THREE.Matrix4();
  data.bodies.getMatrixAt(0, firstBody);
  reduced.apply(reduced, { time: 14, delta: 1 / 60, reduced: true, distance: stopX(5), speed: 0 });
  data.bodies.getMatrixAt(0, laterBody);
  expect(laterBody.elements).toEqual(firstBody.elements);
});

test('idle wing motion glides most of each cycle while scroll surge drives active beats', () => {
  const { parts } = buildDistantBirds();
  const wingbeat = new Wingbeat();
  for (const part of parts) {
    const data = part.mesh.userData.distantBirds;
    for (const flight of data.flights) {
      for (const member of flight.members) {
        const steps = 200;
        let gliding = 0;
        let maxIdle = 0;
        let activeBeats = 0;
        for (let i = 0; i < steps; i++) {
          const t = (i / steps) * member.wingCycle;
          const idle = wingbeat.sample(member, t, false, 0);
          const deviation = Math.abs(idle.flap - member.glideAngle);
          if (deviation < 0.05) gliding++;
          if (deviation > maxIdle) maxIdle = deviation;

          const surging = wingbeat.sample(member, t, false, 1);
          if (Math.abs(surging.flap - member.glideAngle) > 0.12) activeBeats++;
        }
        expect(gliding / steps, `${data.species} glides calmly when idle`).toBeGreaterThan(0.65);
        expect(maxIdle, `${data.species} distinct idle wingbeat`).toBeGreaterThan(0.35);
        expect(activeBeats / steps, `${data.species} beats actively while scrolling`).toBeGreaterThan(0.55);
      }
    }
  }
});

test('light gulls are replaced by seasonal birds in the full scenery', async () => {
  expect(PART_KINDS).not.toContain('gull');
  expect(PART_KINDS).toContain('distant-birds');

  const set = await createPaperScenery(new PaperAssets(), createScalarUniform(0));
  expect(set.group.getObjectByName('gull-wing-left')).toBeUndefined();
  expect(set.group.getObjectByName('gull-wing-right')).toBeUndefined();
  expect(set.animated.filter(part => part.kind === 'distant-birds')).toHaveLength(5);
  expect(set.birds).toHaveLength(5);
}, 60000);

test('every bird season releases its instance buffers on destroy', () => {
  const { root, seasons } = buildDistantBirds();
  const meshes = [];
  root.traverse(object => {
    if (object instanceof THREE.InstancedMesh) meshes.push(object);
  });
  expect(meshes).toHaveLength(15);

  const dispose = vi.spyOn(meshes[0], 'dispose');
  for (const season of seasons) season.destroy();

  expect(dispose).toHaveBeenCalled();
  let remaining = 0;
  root.traverse(object => {
    if (object instanceof THREE.InstancedMesh) remaining++;
  });
  expect(remaining).toBe(0);
});
