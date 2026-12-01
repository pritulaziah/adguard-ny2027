import { createGestureMotion } from '../figure-gesture';

const PERIOD = 9.6;

/** The head bows in the paper plane and rests between greetings. */
export const deerBow = createGestureMotion(PERIOD, 0.12, 1.1, (part, bow) => {
  part.mesh.rotation.z = part.rotation.z - 0.16 * bow;
});

/** One ear flick follows the bow without moving the paper out of its depth band. */
export const deerFlick = createGestureMotion(PERIOD, 1.05, 0.42, (part, flick) => {
  part.mesh.rotation.z = part.rotation.z + 0.24 * flick;
});
