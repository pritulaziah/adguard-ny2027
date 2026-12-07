import { expect, test, vi } from 'vitest';
import * as THREE from 'three';
import { buildDistantBirds } from './distant-birds-fixture.mjs';
import { Wingbeat } from '../../birds/wingbeat.ts';
import { createPaperScenery } from '../index.ts';
import { PaperAssets } from '../../paper/paper-assets.ts';
import { createScalarUniform } from '../../paper/paper-materials.ts';
import { distantBirds } from '../../birds/distant-birds.ts';
import { stopX } from '../../route/route.ts';
import { PartFrames } from '../../year/part-frames.ts';

test('soaring birds fly along with forward and backward scroll and settle when stopped', () => {
  const { parts } = buildDistantBirds();
  const spring = parts.find(entry => entry.mesh.userData.distantBirds.season === 'spring');
  const flight = spring.mesh.userData.distantBirds.flights[0];
  const frames = new PartFrames();

  // Enter Spring at Stop 2.
  frames.update(parts, 0, 1 / 60, false, stopX(2), 0);
  const startX = flight.samplePose(flight.members[0], 0, stopX(2), 1, false).x;
  const startOrbit = flight.runtime.orbitAngle;

  // Scroll forward from Stop 2 toward Stop 3.
  let t = 0;
  for (let i = 1; i <= 60; i++) {
    t = i / 30;
    const d = THREE.MathUtils.lerp(stopX(2), stopX(3), i / 60);
    frames.update(parts, t, 1 / 30, false, d, 6.3);
  }
  const forwardX = flight.samplePose(flight.members[0], t, stopX(3), 1, false).x;
  const forwardOrbit = flight.runtime.orbitAngle;
  expect(forwardX, 'birds fly rightward with forward scroll').toBeGreaterThan(startX + 4);
  expect(forwardOrbit - startOrbit, 'orbit advances actively while scrolling').toBeGreaterThan(1.5);
  expect(flight.runtime.surge, 'scrolling triggers active flight surge').toBeGreaterThan(0.6);

  // Stop scrolling at Stop 3 and let the surge settle back to calm gliding.
  for (let i = 1; i <= 120; i++) {
    t += 1 / 30;
    frames.update(parts, t, 1 / 30, false, stopX(3), 0);
  }
  expect(flight.runtime.surge).toBeLessThan(0.02);

  // Scroll backward toward Stop 2: birds glide smoothly back with the reader.
  for (let i = 1; i <= 60; i++) {
    t += 1 / 30;
    const d = THREE.MathUtils.lerp(stopX(3), stopX(2), i / 60);
    frames.update(parts, t, 1 / 30, false, d, -6.3);
  }
  const backwardX = flight.samplePose(flight.members[0], t, stopX(2), 1, false).x;
  expect(backwardX, 'birds fly leftward with backward scroll').toBeLessThan(forwardX - 3);
  expect(flight.runtime.focusVx, 'the heading receives signed reader speed').toBeCloseTo(-6.3);
  expect(Number.isFinite(flight.runtime.yaw)).toBe(true);
});

test('reduced motion keeps the full flock still in every season', () => {
  const { parts } = buildDistantBirds();
  const frames = new PartFrames();
  const firstBody = new THREE.Matrix4();
  const laterBody = new THREE.Matrix4();
  for (const stop of [0, 2, 4, 5, 7]) {
    frames.update(parts, 0, 1 / 60, true, stopX(stop), 0);
    const active = parts.filter(part => part.mesh.visible);
    expect(active).toHaveLength(1);
    const data = active[0].mesh.userData.distantBirds;
    data.bodies.getMatrixAt(0, firstBody);
    frames.update(parts, 14, 1 / 60, true, stopX(stop), 0);
    data.bodies.getMatrixAt(0, laterBody);
    expect(laterBody.elements).toEqual(firstBody.elements);
    expect(new THREE.Vector3().setFromMatrixScale(laterBody).x).toBeCloseTo(data.flights[0].members[0].size, 5);
  }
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
  const set = await createPaperScenery(new PaperAssets(), createScalarUniform(0));
  expect(set.scene.group.getObjectByName('gull-wing-left')).toBeUndefined();
  expect(set.scene.group.getObjectByName('gull-wing-right')).toBeUndefined();
  expect(set.scene.animated.filter(part => part.apply === distantBirds)).toHaveLength(5);
  expect(set.birds).toHaveLength(5);
  // Every sky object joins one group: 15 clouds, 2 moons, 7 stars, and the sun.
  expect(set.scene.group.getObjectByName('sky-decor')?.children).toHaveLength(25);
}, 60000);

test('every bird season releases its instance buffers on destroy', () => {
  const { root, seasons } = buildDistantBirds();
  const meshes = [];
  root.traverse(object => {
    if (object instanceof THREE.InstancedMesh) meshes.push(object);
  });
  expect(meshes).toHaveLength(15);

  const dispose = meshes.map(mesh => vi.spyOn(mesh, 'dispose'));
  for (const season of seasons) season.destroy();

  for (const release of dispose) expect(release).toHaveBeenCalledTimes(1);
  let remaining = 0;
  root.traverse(object => {
    if (object instanceof THREE.InstancedMesh) remaining++;
  });
  expect(remaining).toBe(0);
});

test('destroying one seasonal renderer keeps the shared flight available to the others', () => {
  const { seasons } = buildDistantBirds();
  const flight = seasons[0].flights[0];
  seasons[0].destroy();
  for (const season of seasons.slice(1)) expect(season.flights).toEqual([flight]);
});
