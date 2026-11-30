import type { PartMotion } from '../part-motion';
import { gesturePulse, gestureTime } from './figure-gesture';

const PERIOD = 9.4;

/** Keep the dip shallow so the head still covers the fixed collar ends. */
export const cowHead: PartMotion = (part, frame) => {
  const dip = gesturePulse(gestureTime(part, frame, PERIOD), 0.1, 1.6);
  part.mesh.position.y = part.position.y - dip * 0.025;
  part.mesh.rotation.z = part.rotation.z - dip * 0.09;
};

export const cowTail: PartMotion = (part, frame) => {
  const sweep = gesturePulse(gestureTime(part, frame, PERIOD), 0.8, 1.7);
  part.mesh.rotation.z = part.rotation.z + sweep * 0.22;
};

export const cowEar: PartMotion = (part, frame) => {
  const twitch = gesturePulse(gestureTime(part, frame, PERIOD), 1.4, 0.45);
  part.mesh.rotation.z = part.rotation.z + twitch * 0.16;
};
