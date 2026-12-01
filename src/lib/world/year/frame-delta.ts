/** The longest frame the world advances, so a stalled tab cannot jump the route. */
export const MAX_FRAME_DELTA = 0.05;

/**
 * One clamp for every frame path: the stage measures the wall clock, the world
 * steps the journey, and the held keys scale their speed. A frame that took
 * longer, or a clock that stepped back, must not move the route by that amount.
 */
export function clampDelta(delta: number): number {
  return Math.max(0, Math.min(delta, MAX_FRAME_DELTA));
}
