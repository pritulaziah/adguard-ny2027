import { createGestureMotion } from '../figure-gesture';

/** A small nose dip keeps the cub on all four short legs. */
export const badgerNod = createGestureMotion(9.2, 0.12, 1.4, (part, nod) => {
  part.mesh.rotation.z = part.rotation.z - nod * 0.09;
});
