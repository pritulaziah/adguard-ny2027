import { createGestureMotion, createTwoBeatGestureMotion } from '../figure-gesture';

const PERIOD = 8.6;

/** Curious sideways tilt in the paper plane. */
export const penguinHead = createGestureMotion(PERIOD, 0.12, 1.35, (part, tilt) => {
  part.mesh.rotation.z = part.rotation.z + tilt * 0.14;
});

/** Two quick flipper flaps right after the head tilt. */
export const penguinWing = createTwoBeatGestureMotion(PERIOD, [0.4, 0.56], [1.08, 0.56], (part, first, second) => {
  part.mesh.rotation.z = part.rotation.z + (first + second) * 0.34;
});
