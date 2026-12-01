import type { MotionFrame, PaperPart } from '../part-motion';

// Moving parts farther than this from the camera cannot be seen; skip their math.
const MOTION_SPAN = 13;

/** Drives every part that needs motion on a frame. */
export class PartFrames {
  private readonly frame: MotionFrame = { time: 0, delta: 0, reduced: false, distance: 0, departure: 0 };

  /** Advances the parts near the camera and skips the rest. */
  update(
    parts: PaperPart[],
    time: number,
    delta: number,
    reduced: boolean,
    distance: number,
    speed: number,
    departure = 0,
  ): void {
    const frame = this.frame;
    frame.time = time;
    frame.delta = delta;
    frame.reduced = reduced;
    frame.distance = distance;
    frame.speed = speed;
    frame.departure = departure;

    // The motion was bound to each part at build time, so this loop has no
    // branch on the part kind. Parts outside the view skip their math.
    for (const part of parts) {
      if (Math.abs(part.worldX - distance) > (part.span ?? MOTION_SPAN)) continue;
      part.apply(part, frame);
    }
  }
}
