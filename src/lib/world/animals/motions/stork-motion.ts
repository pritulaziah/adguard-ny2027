import { createGestureMotion } from '../figure-gesture';

const PERIOD = 8.8;

/** Graceful forward head and neck bow over the riverbank. */
export const storkHead = createGestureMotion(PERIOD, 0.12, 1.5, (part, bow) => {
  part.mesh.rotation.z = part.rotation.z + bow * 0.15;
});

/** Soft feather rustle right after the bow. */
export const storkWing = createGestureMotion(PERIOD, 0.95, 0.85, (part, lift) => {
  part.mesh.rotation.z = part.rotation.z + lift * 0.14;
});
