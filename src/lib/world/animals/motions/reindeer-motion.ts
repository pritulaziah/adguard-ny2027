import { createGestureMotion } from '../figure-gesture';

const PERIOD = 9.8;

/** The antlers follow one slow nod in the paper plane. */
export const reindeerBow = createGestureMotion(PERIOD, 0.14, 1.35, (part, bow) => {
  part.mesh.rotation.z = part.rotation.z - 0.12 * bow;
});

/** One crisp ear flick follows the bow in the paper plane. */
export const reindeerEar = createGestureMotion(PERIOD, 1.35, 0.45, (part, flick) => {
  part.mesh.rotation.z = part.rotation.z + 0.2 * flick;
});
