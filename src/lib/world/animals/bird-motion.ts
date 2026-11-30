import type { PartMotion } from '../part-motion';
import { gesturePulse, gestureTime } from './figure-gesture';

const PERIOD = 8.8;

/** The small peck keeps the face in the paper plane and the feet on the branch. */
export const birdPeck: PartMotion = (part, frame) => {
  const time = gestureTime(part, frame, PERIOD);
  part.mesh.rotation.z = part.rotation.z + 0.18 * gesturePulse(time, 0.12, 0.62);
};

/** One wing lift follows the peck, then the bird returns to its still pose. */
export const birdLift: PartMotion = (part, frame) => {
  const time = gestureTime(part, frame, PERIOD);
  part.mesh.rotation.z = part.rotation.z + 0.24 * gesturePulse(time, 0.82, 0.82);
};
