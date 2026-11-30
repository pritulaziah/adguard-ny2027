import type { PartMotion } from '../part-motion';
import { gesturePulse, gestureTime } from './figure-gesture';

const PERIOD = 9.6;

/** The head bows in the paper plane and rests between greetings. */
export const deerBow: PartMotion = (part, frame) => {
  const time = gestureTime(part, frame, PERIOD);
  part.mesh.rotation.z = part.rotation.z - 0.16 * gesturePulse(time, 0.12, 1.1);
};

/** One ear flick follows the bow without moving the paper out of its depth band. */
export const deerFlick: PartMotion = (part, frame) => {
  const time = gestureTime(part, frame, PERIOD);
  part.mesh.rotation.z = part.rotation.z + 0.24 * gesturePulse(time, 1.05, 0.42);
};
