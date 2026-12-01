import { createGestureMotion } from '../figure-gesture';

const PERIOD = 8.8;

/** The small peck keeps the face in the paper plane and the feet on the branch. */
export const birdPeck = createGestureMotion(PERIOD, 0.12, 0.62, (part, peck) => {
  part.mesh.rotation.z = part.rotation.z + 0.18 * peck;
});

/** One wing lift follows the peck, then the bird returns to its still pose. */
export const birdLift = createGestureMotion(PERIOD, 0.82, 0.82, (part, lift) => {
  part.mesh.rotation.z = part.rotation.z + 0.24 * lift;
});
