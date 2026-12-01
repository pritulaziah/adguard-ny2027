import { createTwoBeatGestureMotion } from '../figure-gesture';

/** Two soft waves have a long pause, so the arm does not swing continuously. */
export const snowmanWave = createTwoBeatGestureMotion(9.2, [0.1, 0.7], [0.92, 0.7], (part, first, second) => {
  part.mesh.rotation.z = part.rotation.z + 0.26 * first + 0.22 * second;
});
