/** A camera this close to its target counts as arrived. */
const SETTLE_DISTANCE = 0.08;
/** A camera that cannot close the gap settles anyway after this long. */
const SETTLE_LIMIT = 0.9;

/**
 * Bounded wait for the camera to reach the frame of a stop. The world asks once
 * per frame and writes the store only on the transition, so a still camera never
 * repeats the write.
 */
export class CameraSettle {
  private elapsed = 0;

  /** Forgets the wait, so a scroll or a resize starts its own timer. */
  reset(): void {
    this.elapsed = 0;
  }

  /** Args: frame time, the gap to the target, and the journey flags. */
  update(delta: number, gap: number, moving: boolean, settled: boolean): boolean {
    if (moving || settled) return false;
    this.elapsed += delta;
    if (gap < SETTLE_DISTANCE || this.elapsed > SETTLE_LIMIT) {
      this.reset();
      return true;
    }
    return false;
  }
}
