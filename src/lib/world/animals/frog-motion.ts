import type { PartMotion } from '../part-motion';
import { gesturePulse, gestureTime } from './figure-gesture';

/** One small hop returns the whole paper cut to its lily pad before the pause. */
export const frogHop: PartMotion = (part, frame) => {
  const hop = gesturePulse(gestureTime(part, frame, 7.8), 0.15, 0.95);
  part.mesh.position.y = part.position.y + hop * 0.13;
};
