import { createGestureMotion } from '../figure-gesture';

const PERIOD = 8.3;
const START = 0.2;
const DURATION = 2.8;

/** The bees arc away from the roof, keeping each paper insect in one depth band. */
export const beeOrbit = createGestureMotion(PERIOD, START, DURATION, (part, pulse, time) => {
  const side = typeof part.mesh.userData.beeSide === 'number' ? part.mesh.userData.beeSide : 1;
  const angle = ((time - START) / DURATION) * Math.PI * 2;
  const arc = Math.sin(angle) * pulse;
  part.mesh.position.x = part.position.x + side * pulse * 0.24;
  part.mesh.position.y = part.position.y + pulse * 0.08 + side * arc * 0.1;
  part.mesh.rotation.z = part.rotation.z - side * arc * 0.12;
});
