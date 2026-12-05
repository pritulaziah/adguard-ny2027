import { createGestureMotion, createTwoBeatGestureMotion } from '../figure-gesture';

const PERIOD = 9.2;

/** Slow, warm woodland nod. */
export const bearHead = createGestureMotion(PERIOD, 0.12, 1.55, (part, nod) => {
  part.mesh.rotation.z = part.rotation.z - nod * 0.11;
});

/** Friendly two-beat paw wave. */
export const bearPaw = createTwoBeatGestureMotion(PERIOD, [0.35, 0.68], [1.12, 0.68], (part, first, second) => {
  part.mesh.rotation.z = part.rotation.z + (first + second) * 0.26;
});
