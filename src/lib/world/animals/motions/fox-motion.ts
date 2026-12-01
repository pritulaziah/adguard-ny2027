import { createGestureMotion } from '../figure-gesture';

/** Leans the head with one small in-plane tilt, keeping the neck attached. */
export const foxHead = createGestureMotion(8.4, 0.12, 1.8, (part, lean) => {
  part.mesh.position.x = part.position.x - 0.035 * lean;
  part.mesh.position.y = part.position.y - 0.025 * lean;
  part.mesh.rotation.z = part.rotation.z + 0.18 * lean;
});
