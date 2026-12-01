import { createGestureMotion } from '../figure-gesture';

/** One small hop returns the whole paper cut to its lily pad before the pause. */
export const frogHop = createGestureMotion(7.8, 0.15, 0.95, (part, hop) => {
  part.mesh.position.y = part.position.y + hop * 0.13;
});
