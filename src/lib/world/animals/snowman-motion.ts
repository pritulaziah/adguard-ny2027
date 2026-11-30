import type { PartMotion } from '../part-motion';
import { gesturePulse, gestureTime } from './figure-gesture';

/** Two soft waves have a long pause, so the arm does not swing continuously. */
export const snowmanWave: PartMotion = (part, frame) => {
  const time = gestureTime(part, frame, 9.2);
  const first = gesturePulse(time, 0.1, 0.7);
  const second = gesturePulse(time, 0.92, 0.7);
  part.mesh.rotation.z = part.rotation.z + 0.26 * first + 0.22 * second;
};
