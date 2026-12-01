import { expect, test } from 'vitest';
import * as THREE from 'three';
import { createGestureMotion, createTwoBeatGestureMotion } from './figure-gesture.ts';

function partFor() {
  const mesh = new THREE.Group();
  mesh.position.set(1, 2, 3);
  mesh.rotation.set(0.1, 0.2, 0.3);
  return {
    mesh,
    position: mesh.position.clone(),
    rotation: mesh.rotation.clone(),
    scale: mesh.scale.clone(),
    phase: 0,
    startedAt: 0,
  };
}

function frame(time, reduced = false) {
  return { time, delta: 1 / 60, reduced, distance: 0 };
}

test('a gesture at rest writes nothing and parks its matrix', () => {
  const part = partFor();
  let writes = 0;
  const motion = createGestureMotion(10, 0, 1, () => {
    writes++;
  });

  motion(part, frame(5));
  expect(writes).toBe(0);
  expect(part.mesh.matrixAutoUpdate).toBe(false);
});

test('a moving pulse writes the pose and turns the matrix update on', () => {
  const part = partFor();
  let writes = 0;
  const motion = createGestureMotion(10, 0, 1, () => {
    writes++;
  });

  motion(part, frame(0.5));
  expect(writes).toBe(1);
  expect(part.mesh.matrixAutoUpdate).toBe(true);
});

test('the frame that ends a gesture writes the rest pose once', () => {
  const part = partFor();
  const motion = createGestureMotion(10, 0, 1, (part, pulse) => {
    part.mesh.rotation.z = part.rotation.z + pulse * 0.5;
  });

  motion(part, frame(0.5));
  expect(part.mesh.rotation.z).toBeGreaterThan(part.rotation.z);

  // The pulse falls to zero while the part is still displaced.
  motion(part, frame(5));
  expect(part.mesh.rotation.z).toBe(part.rotation.z);
  expect(part.mesh.matrixAutoUpdate, 'the rest pose still needs one compose').toBe(true);

  // The next still frame has nothing to write and parks the matrix.
  motion(part, frame(6));
  expect(part.mesh.matrixAutoUpdate).toBe(false);
});

test('a two-beat gesture writes both beats and skips the gap between them', () => {
  const part = partFor();
  const beats = [];
  const motion = createTwoBeatGestureMotion(10, [0, 0.5], [5, 0.5], (part, first, second) => {
    beats.push([first, second]);
  });

  motion(part, frame(0.25));
  motion(part, frame(5.25));
  expect(beats).toHaveLength(2);
  expect(beats[0][0]).toBeGreaterThan(0);
  expect(beats[0][1]).toBe(0);
  expect(beats[1][0]).toBe(0);
  expect(beats[1][1]).toBeGreaterThan(0);

  motion(part, frame(2));
  expect(beats, 'both pulses are zero between the beats').toHaveLength(2);
  expect(part.mesh.matrixAutoUpdate).toBe(false);
});
