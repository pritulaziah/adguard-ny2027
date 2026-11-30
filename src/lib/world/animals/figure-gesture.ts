import type { MotionFrame, PaperPart } from '../part-motion';

/** Parts of one figure share a clock, and a click starts its gesture again. */
export function gestureTime(part: PaperPart, frame: MotionFrame, period: number): number {
  if (frame.reduced) return -1;
  const time = part.startedAt === undefined ? frame.time + part.phase : frame.time - part.startedAt;
  return time < 0 ? -1 : time % period;
}

/** A paper part eases out and back, with zero speed at both ends. */
export function gesturePulse(time: number, start: number, duration: number): number {
  const progress = (time - start) / duration;
  if (progress <= 0 || progress >= 1) return 0;
  return (1 - Math.cos(progress * Math.PI * 2)) / 2;
}
