import { createGestureMotion } from '../figure-gesture';

const PERIOD = 9.4;

/** Keep the dip shallow so the head still covers the fixed collar ends. */
export const cowHead = createGestureMotion(PERIOD, 0.1, 1.6, (part, dip) => {
  part.mesh.position.y = part.position.y - dip * 0.025;
  part.mesh.rotation.z = part.rotation.z - dip * 0.09;
});

export const cowTail = createGestureMotion(PERIOD, 0.8, 1.7, (part, sweep) => {
  part.mesh.rotation.z = part.rotation.z + sweep * 0.22;
});

export const cowEar = createGestureMotion(PERIOD, 1.4, 0.45, (part, twitch) => {
  part.mesh.rotation.z = part.rotation.z + twitch * 0.16;
});
