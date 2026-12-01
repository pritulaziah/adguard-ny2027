import { createGestureMotion } from '../figure-gesture';

/** One broad ear fold stays visible from the front and then returns to rest. */
export const bunnyFold = createGestureMotion(8.4, 0.12, 1.15, (part, fold) => {
  part.mesh.rotation.z = part.rotation.z - 0.42 * fold;
});
