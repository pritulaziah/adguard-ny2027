import type { PartMotion } from '../part-motion';
import { gesturePulse, gestureTime } from './figure-gesture';

/** Tilts the paper face to each side before a long quiet interval. */
export const owlHead: PartMotion = (part, frame) => {
  const time = gestureTime(part, frame, 9.2);
  const left = gesturePulse(time, 0.12, 1.1);
  const right = gesturePulse(time, 1.5, 1.1);
  part.mesh.rotation.z = part.rotation.z + 0.25 * left - 0.2 * right;
};
