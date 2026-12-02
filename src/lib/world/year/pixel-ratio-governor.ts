/** The drawing buffer scales, from the sharpest to the cheapest. */
export const PIXEL_RATIO_STEPS = [1.6, 1.25, 1] as const;
/** The largest drawing buffer scale. It matches the frame that the site measured. */
export const MAX_PIXEL_RATIO = PIXEL_RATIO_STEPS[0];
/** The middle step, for a device that misses frames at the full buffer. */
export const MID_PIXEL_RATIO = PIXEL_RATIO_STEPS[1];
/** The last step, for a device that still misses frames at the middle one. */
export const MIN_PIXEL_RATIO = PIXEL_RATIO_STEPS[2];
/** A frame longer than this has no GPU time left on the current buffer. */
export const SLOW_FRAME_MS = 18;
/** A frame shorter than this has room to draw the full buffer again. */
export const FAST_FRAME_MS = 12;
/** Slow frames in a row before the ratio drops, so one hitch never changes it. */
export const DOWN_FRAMES = 60;
/** Fast frames in a row before the ratio rises, so the governor cannot oscillate. */
export const UP_FRAMES = 240;

/** A device ratio below one or without a value falls back to one. */
function deviceRatio(value: number): number {
  return Number.isFinite(value) && value > 0 ? value : 1;
}

/** The buffer scale for one device ratio and quality step. */
export function pixelRatioFor(devicePixelRatio: number, step: number): number {
  const index = Math.min(Math.max(Math.trunc(step), 0), PIXEL_RATIO_STEPS.length - 1);
  return Math.min(deviceRatio(devicePixelRatio), PIXEL_RATIO_STEPS[index]);
}

/**
 * Chooses the drawing buffer scale from the measured frame interval. The frame
 * interval is the only signal that a GPU cannot keep up: a WebGPU submission
 * returns before the frame completes, so CPU time says nothing.
 *
 * The two thresholds leave a dead band. A device at about 60 Hz holds the
 * interval of its display, so it never sits inside the fast band by accident.
 * A slow device drops one step per run and can rest on the last step, so a
 * buffer that still misses frames has one cheaper place to go.
 */
export class PixelRatioGovernor {
  private device: number;
  private step = 0;
  private slow = 0;
  private fast = 0;

  constructor(devicePixelRatio: number) {
    this.device = deviceRatio(devicePixelRatio);
  }

  /** The scale that the renderer must use now. */
  get current(): number {
    return pixelRatioFor(this.device, this.step);
  }

  /**
   * Takes a new device ratio, as when the window moves to another screen, and
   * keeps the chosen quality step. Returns true when the scale changed.
   */
  setDeviceRatio(devicePixelRatio: number): boolean {
    const next = deviceRatio(devicePixelRatio);
    if (next === this.device) return false;
    const before = this.current;
    this.device = next;
    return this.current !== before;
  }

  /**
   * Feeds one measured frame interval in milliseconds. Returns the new scale
   * when it moved, and null on a frame that keeps the current one. A caller
   * resizes the drawing buffer only on a change. A very long frame, such as a
   * stall of the whole main thread, counts as one slow frame: a device that
   * cannot finish a frame at all must still reach the lower steps.
   */
  sample(frameMs: number): number | null {
    if (!Number.isFinite(frameMs) || frameMs <= 0) return null;

    if (frameMs > SLOW_FRAME_MS) {
      this.slow++;
      this.fast = 0;
    } else if (frameMs < FAST_FRAME_MS) {
      this.fast++;
      this.slow = 0;
    } else {
      // The dead band holds the scale and forgets both runs.
      this.slow = 0;
      this.fast = 0;
      return null;
    }

    if (this.slow >= DOWN_FRAMES) {
      this.slow = 0;
      return this.step === PIXEL_RATIO_STEPS.length - 1 ? null : this.setStep(this.step + 1);
    }
    if (this.fast >= UP_FRAMES) {
      this.fast = 0;
      return this.step === 0 ? null : this.setStep(this.step - 1);
    }
    return null;
  }

  /** Returns the new scale, or null when the step did not change its value. */
  private setStep(step: number): number | null {
    const before = this.current;
    this.step = step;
    return this.current === before ? null : this.current;
  }
}
