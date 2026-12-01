import { createGestureMotion } from '../figure-gesture';

/** Lifts the joined paw and acorn to the muzzle, then leaves them at rest. */
export const squirrelAcorn = createGestureMotion(8.8, 0.12, 1.8, (part, lift) => {
  part.mesh.position.x = part.position.x - 0.055 * lift;
  part.mesh.position.y = part.position.y + 0.27 * lift;
});
