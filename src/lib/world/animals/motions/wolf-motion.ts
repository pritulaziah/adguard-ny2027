import { createGestureMotion } from '../figure-gesture';

const PERIOD = 9.0;

/** Calm attentive head tilt looking ahead toward the snowy winter edge. */
export const wolfHead = createGestureMotion(PERIOD, 0.14, 1.5, (part, tilt) => {
  part.mesh.rotation.z = part.rotation.z + tilt * 0.12;
});

/** Gentle friendly wag of the bushy silver tail behind the haunch. */
export const wolfTail = createGestureMotion(PERIOD, 0.72, 1.45, (part, wag) => {
  part.mesh.rotation.z = part.rotation.z + wag * 0.18;
});
