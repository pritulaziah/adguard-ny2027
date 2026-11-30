import type { PartMotion } from '../part-motion';
import { gesturePulse, gestureTime } from './figure-gesture';

/** One broad ear fold stays visible from the front and then returns to rest. */
export const bunnyFold: PartMotion = (part, frame) => {
  const time = gestureTime(part, frame, 8.4);
  part.mesh.rotation.z = part.rotation.z - 0.42 * gesturePulse(time, 0.12, 1.15);
};
