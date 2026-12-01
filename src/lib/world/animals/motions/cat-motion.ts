import { createGestureMotion } from '../figure-gesture';

const PERIOD = 8.7;

export const catHead = createGestureMotion(PERIOD, 0.08, 2.1, (part, tilt) => {
  part.mesh.rotation.z = part.rotation.z + tilt * 0.1;
});

export const catBlink = createGestureMotion(PERIOD, 0.75, 0.7, (part, blink) => {
  part.mesh.scale.y = part.scale.y * (1 - blink * 0.92);
});

export const catTail = createGestureMotion(PERIOD, 1.4, 1.3, (part, curl) => {
  part.mesh.rotation.z = part.rotation.z + curl * 0.14;
});
