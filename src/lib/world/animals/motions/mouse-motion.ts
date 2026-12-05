import { createGestureMotion } from '../figure-gesture';

const PERIOD = 8.4;

/** Curious gentle sideways head tilt. */
export const mouseHead = createGestureMotion(PERIOD, 0.12, 1.35, (part, tilt) => {
  part.mesh.rotation.z = part.rotation.z + tilt * 0.14;
});

/** Soft curl swish of the slender tail behind the haunch. */
export const mouseTail = createGestureMotion(PERIOD, 0.6, 1.35, (part, swish) => {
  part.mesh.rotation.z = part.rotation.z + swish * 0.2;
});
