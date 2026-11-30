import type { PartMotion } from '../part-motion';
import { gesturePulse, gestureTime } from './figure-gesture';

/** Leans the head with one small in-plane tilt, keeping the neck attached. */
export const foxHead: PartMotion = (part, frame) => {
  const time = gestureTime(part, frame, 8.4);
  const lean = gesturePulse(time, 0.12, 1.8);
  part.mesh.position.x = part.position.x - 0.035 * lean;
  part.mesh.position.y = part.position.y - 0.025 * lean;
  part.mesh.rotation.z = part.rotation.z + 0.18 * lean;
};
