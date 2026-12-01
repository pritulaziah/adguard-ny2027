import { createTwoBeatGestureMotion } from '../figure-gesture';

/** Tilts the paper face to each side before a long quiet interval. */
export const owlHead = createTwoBeatGestureMotion(9.2, [0.12, 1.1], [1.5, 1.1], (part, left, right) => {
  part.mesh.rotation.z = part.rotation.z + 0.25 * left - 0.2 * right;
});
