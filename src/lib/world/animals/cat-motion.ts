import type { PartMotion } from '../part-motion';
import { gesturePulse, gestureTime } from './figure-gesture';

const PERIOD = 8.7;

export const catHead: PartMotion = (part, frame) => {
  const tilt = gesturePulse(gestureTime(part, frame, PERIOD), 0.08, 2.1);
  part.mesh.rotation.z = part.rotation.z + tilt * 0.1;
};

export const catBlink: PartMotion = (part, frame) => {
  const blink = gesturePulse(gestureTime(part, frame, PERIOD), 0.75, 0.7);
  part.mesh.scale.y = part.scale.y * (1 - blink * 0.92);
};

export const catTail: PartMotion = (part, frame) => {
  const curl = gesturePulse(gestureTime(part, frame, PERIOD), 1.4, 1.3);
  part.mesh.rotation.z = part.rotation.z + curl * 0.14;
};
