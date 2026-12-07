import { createGestureMotion } from '../figure-gesture';

/** A curious nod keeps the horns, ears, and beard on one rigid paper cut. */
export const goatHead = createGestureMotion(9.4, 0.12, 1.45, (part, pulse) => {
  part.mesh.rotation.z = part.rotation.z - pulse * 0.19;
});

export const goatTail = createGestureMotion(9.4, 0.5, 0.9, (part, pulse) => {
  part.mesh.rotation.z = part.rotation.z + pulse * 0.28;
});
