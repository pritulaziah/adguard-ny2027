import { createGestureMotion } from '../figure-gesture';

/** Shuffles beside the stump and returns, with a small paper-body rock. */
export const hedgehogStep = createGestureMotion(8.6, 0.12, 1.8, (part, step) => {
  part.mesh.position.x = part.position.x - 0.12 * step;
  part.mesh.rotation.z = part.rotation.z + 0.012 * step;
});
