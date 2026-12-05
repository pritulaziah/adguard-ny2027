import { createGestureMotion } from '../figure-gesture';

const PERIOD = 9.0;

/** Shallow grazing dip that keeps the wool crown joined to the torso. */
export const sheepHead = createGestureMotion(PERIOD, 0.14, 1.65, (part, dip) => {
  part.mesh.position.y = part.position.y - dip * 0.03;
  part.mesh.rotation.z = part.rotation.z - dip * 0.13;
});
