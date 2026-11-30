import type { PartMotion } from '../part-motion';
import { gesturePulse, gestureTime } from './figure-gesture';

/** Lifts the joined paw and acorn to the muzzle, then leaves them at rest. */
export const squirrelAcorn: PartMotion = (part, frame) => {
  const time = gestureTime(part, frame, 8.8);
  const lift = gesturePulse(time, 0.12, 1.8);
  part.mesh.position.x = part.position.x - 0.055 * lift;
  part.mesh.position.y = part.position.y + 0.27 * lift;
};
