/** One knob that stretches every scene along the route. */
export const STRETCH = 1.15;
export const STOP_COUNT = 10;
export const STOP_SPACING = 11 * STRETCH;
const LAST_STORY_DISTANCE = (STOP_COUNT - 1) * STOP_SPACING;
const FINALE_SPACING_SCALE = 0.65;
/**
 * The summer limits. `seasons.ts` builds the summer borders from these limits,
 * so the weather band, the stream, and the bridge cannot drift.
 */
export const SUMMER_START = 3.5 * STOP_SPACING;
export const SUMMER_END = 6.5 * STOP_SPACING;

/** Story spacing stays fixed; the final approach is 35% shorter. */
export function routeDistance(distance: number): number {
  return distance <= LAST_STORY_DISTANCE
    ? distance
    : LAST_STORY_DISTANCE + (distance - LAST_STORY_DISTANCE) * FINALE_SPACING_SCALE;
}

/** Inverse of the route spacing, including the shorter final approach. */
export function routeProgress(distance: number): number {
  const unscaled =
    distance <= LAST_STORY_DISTANCE
      ? distance
      : LAST_STORY_DISTANCE + (distance - LAST_STORY_DISTANCE) / FINALE_SPACING_SCALE;
  return unscaled / STOP_SPACING;
}

/** The finale stop stands here; all nine stories come before it. */
export const STORY_END = routeDistance(STOP_COUNT * STOP_SPACING);
/** The retro van continues through the New Year scene. */
export const JOURNEY_END = STORY_END + 3;
export const TRACK_LENGTH = STORY_END + 12;
/** The final winter scene starts halfway after the last story. */
export const FINALE_START = routeDistance((STOP_COUNT - 0.5) * STOP_SPACING);
/** Crossing 40% of the final scene commits the rest of the ride automatically. */
export const FINALE_TRIGGER = FINALE_START + (JOURNEY_END - FINALE_START) * 0.4;
export const STORY_Z = -2.23;
/** Top of the paper ground. The diorama stands on it. */
export const GROUND_TOP_Y = 0.26;
/** The nearest band of diorama decoration. A framed view ends here. */
export const FOREGROUND_Z = 1.15;
/** The straight road sits between the near figures and the rear meadow. */
export const ROAD_Z = -1.05;

const FOLLOW_RATE = 2.6;
const REST = 0.002;

function clampDistance(distance: number): number {
  return Math.max(0, Math.min(JOURNEY_END, distance));
}

export function stopX(index: number): number {
  return routeDistance(index * STOP_SPACING);
}

// The stops never move, so the halfway points are computed once.
const STOP_MIDPOINTS = Array.from({ length: STOP_COUNT }, (_, index) => (stopX(index) + stopX(index + 1)) / 2);

export function stopIndexAt(distance: number): number {
  for (let index = 0; index < STOP_COUNT; index++) {
    if (distance < STOP_MIDPOINTS[index]) return index;
  }
  return STOP_COUNT;
}

/**
 * Free scrolling. Input moves a target, the vehicle eases toward it and stops
 * where the reader left it before the finale: no magnetic snapping.
 * The final approach hands control to the departing van and ends route input.
 * The state is read through getters; only `scroll`, `step`, `seek`, and `reset`
 * move it, so no caller can leave the journey in an impossible position.
 */
export class JourneyMotion {
  private current = 0;
  private destination = 0;
  private currentSpeed = 0;
  private inMotion = false;

  get distance(): number {
    return this.current;
  }

  get target(): number {
    return this.destination;
  }

  get speed(): number {
    return this.currentSpeed;
  }

  get moving(): boolean {
    return this.inMotion;
  }

  get finished(): boolean {
    return this.current >= JOURNEY_END;
  }

  get committedToFinale(): boolean {
    return this.current >= FINALE_TRIGGER;
  }

  scroll(deltaUnits: number): boolean {
    if (this.committedToFinale || this.finished || !Number.isFinite(deltaUnits) || Math.abs(deltaUnits) < 1e-5)
      return false;
    const next = clampDistance(this.destination + deltaUnits);
    if (Math.abs(next - this.destination) < 1e-6) return false;
    this.destination = next;
    this.inMotion = true;
    return true;
  }

  /** Advances the vehicle toward the target. Returns true on the frame it comes to rest. */
  step(delta: number): boolean {
    const dt = Math.max(delta, 0);
    if (dt === 0 || !this.inMotion) {
      this.currentSpeed = 0;
      return false;
    }

    const previous = this.current;
    this.current += (this.destination - this.current) * (1 - Math.exp(-dt * FOLLOW_RATE));
    if (Math.abs(this.destination - this.current) < REST) this.current = this.destination;
    if (this.committedToFinale) this.destination = JOURNEY_END;

    if (Math.abs(this.destination - this.current) < REST) {
      this.current = this.destination;
      this.currentSpeed = 0;
      this.inMotion = false;
      return true;
    }

    this.currentSpeed = (this.current - previous) / dt;
    return false;
  }

  /** Places the journey at rest on the route, as if the reader had arrived there. */
  seek(distance: number): void {
    const at = clampDistance(distance);
    this.current = at;
    this.destination = this.committedToFinale ? JOURNEY_END : at;
    this.currentSpeed = 0;
    this.inMotion = this.destination > at;
  }

  reset(): void {
    this.seek(0);
  }
}
