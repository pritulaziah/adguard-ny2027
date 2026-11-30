import type { PartMotion } from '../part-motion';
import { gesturePulse, gestureTime } from './figure-gesture';

/** Shuffles beside the stump and returns, with a small paper-body rock. */
export const hedgehogStep: PartMotion = (part, frame) => {
  const time = gestureTime(part, frame, 8.6);
  const step = gesturePulse(time, 0.12, 1.8);
  part.mesh.position.x = part.position.x - 0.12 * step;
  part.mesh.rotation.z = part.rotation.z + 0.012 * step;
};
