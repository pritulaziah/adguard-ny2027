import { createTwoBeatGestureMotion } from '../figure-gesture';

const PERIOD = 8.8;

/** Proud two-beat crow nod with an upward chin lift. */
export const roosterHead = createTwoBeatGestureMotion(PERIOD, [0.1, 0.85], [1.05, 0.65], (part, first, second) => {
  part.mesh.rotation.z = part.rotation.z + first * 0.17 + second * 0.1;
});
