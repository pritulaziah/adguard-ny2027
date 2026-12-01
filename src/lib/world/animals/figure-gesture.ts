import type { MotionFrame, PaperPart, PartMotion } from '../part-motion';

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

/** Writes one gesture pose. The extra `time` drives a motion such as an arc. */
type GesturePose = (part: PaperPart, pulse: number, time: number) => void;

/** Writes a pose driven by two separate beats of one gesture. */
type TwoBeatPose = (part: PaperPart, first: number, second: number, time: number) => void;

/**
 * Binds one gesture window to its figure motion. The factory runs once at load,
 * so the frame loop calls a plain function and each `*-motion.ts` names only
 * the window and the paper it moves.
 */
export function createGestureMotion(period: number, start: number, duration: number, pose: GesturePose): PartMotion {
  return (part, frame) => {
    const time = gestureTime(part, frame, period);
    const pulse = gesturePulse(time, start, duration);
    if (gestureIdle(part, pulse)) return;
    pose(part, pulse, time);
  };
}

/** Binds a gesture that beats twice, as the snowman's wave and the owl's head. */
export function createTwoBeatGestureMotion(
  period: number,
  first: [number, number],
  second: [number, number],
  pose: TwoBeatPose,
): PartMotion {
  return (part, frame) => {
    const time = gestureTime(part, frame, period);
    const a = gesturePulse(time, first[0], first[1]);
    const b = gesturePulse(time, second[0], second[1]);
    if (gestureIdle(part, a + b)) return;
    pose(part, a, b, time);
  };
}

/**
 * Reports a frame with nothing to write: the pulse is zero and the part holds
 * its rest pose. Such a part parks its local matrix, so `updateMatrixWorld`
 * stops recomposing every figure near the camera. A moving pulse turns the
 * update back on.
 */
function gestureIdle(part: PaperPart, pulse: number): boolean {
  const mesh = part.mesh;
  if (pulse !== 0) {
    mesh.matrixAutoUpdate = true;
    return false;
  }
  if (isAtRest(part)) {
    mesh.matrixAutoUpdate = false;
    return true;
  }
  // The pulse just fell to zero: let the caller write the rest pose, so the
  // renderer composes it one last time before the part is parked.
  mesh.matrixAutoUpdate = true;
  return false;
}

/** A part is at rest when it still holds the pose captured at build time. */
function isAtRest(part: PaperPart): boolean {
  const mesh = part.mesh;
  return mesh.position.equals(part.position) && mesh.rotation.equals(part.rotation) && mesh.scale.equals(part.scale);
}
