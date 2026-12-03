/** One knob that stretches every scene along the route. */
export const STRETCH = 1.15;
export const STOP_COUNT = 7;
export const STOP_SPACING = 11 * STRETCH;
/** Additional river distance, inserted only inside the summer section. */
export const SUMMER_EXTENSION = 3;
/**
 * The summer limits in the shorter route units. `routeDistance` adds
 * `SUMMER_EXTENSION` between them. `seasons.ts` builds the summer borders from
 * these limits, so the weather band, the stream, and the bridge cannot drift.
 */
export const SUMMER_START = 3.5 * STOP_SPACING;
export const SUMMER_END = 4.5 * STOP_SPACING;

/** Convert the original route distance to the longer summer route. */
export function routeDistance(distance: number): number {
  const fraction = Math.max(0, Math.min(1, (distance - SUMMER_START) / STOP_SPACING));
  return distance + SUMMER_EXTENSION * fraction;
}

/** Fractional stop index, including the unequal summer intervals. */
export function routeProgress(distance: number): number {
  let original = distance;
  if (distance >= SUMMER_END + SUMMER_EXTENSION) original -= SUMMER_EXTENSION;
  else if (distance > SUMMER_START) {
    original = SUMMER_START + (distance - SUMMER_START) / (1 + SUMMER_EXTENSION / STOP_SPACING);
  }
  return original / STOP_SPACING;
}

/** The last story stands here; the road continues past it. */
export const STORY_END = routeDistance(STOP_COUNT * STOP_SPACING);
/** The retro van continues through the New Year scene. */
export const JOURNEY_END = STORY_END + 6;
export const TRACK_LENGTH = STORY_END + 14;
export const STORY_Z = -2.23;
/** Top of the paper ground. The diorama stands on it. */
export const GROUND_TOP_Y = 0.26;
/** The nearest band of diorama decoration. A framed view ends here. */
export const FOREGROUND_Z = 1.15;

const FOLLOW_RATE = 2.6;
const REST = 0.002;
const FINALE_HANDOFF = 0.6;
/** Duration of a full-route fast drive to the finale, in seconds. */
const RUSH_FULL_DURATION = 2.6;
const RUSH_MIN_DURATION = 0.65;

export function clampDistance(distance: number): number {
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
 * where the reader left it: no magnetic snapping, no automatic legs.
 * The final approach hands control to the departing van and ends route input.
 * The state is read through getters; only `scroll`, `step`, `seek`, and `reset`
 * move it, so no caller can leave the journey in an impossible position.
 */
export class JourneyMotion {
  private current = 0;
  private destination = 0;
  private currentSpeed = 0;
  private inMotion = false;
  private rushing = false;
  private rushStart = 0;
  private rushElapsed = 0;
  private rushDuration = 0;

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

  get rushingToFinale(): boolean {
    return this.rushing;
  }

  get finished(): boolean {
    return this.current >= JOURNEY_END;
  }

  get committedToFinale(): boolean {
    return this.destination >= JOURNEY_END && this.current >= JOURNEY_END - FINALE_HANDOFF;
  }

  scroll(deltaUnits: number): boolean {
    if (
      this.rushing ||
      this.committedToFinale ||
      this.finished ||
      !Number.isFinite(deltaUnits) ||
      Math.abs(deltaUnits) < 1e-5
    )
      return false;
    const next = clampDistance(this.destination + deltaUnits);
    if (Math.abs(next - this.destination) < 1e-6) return false;
    this.destination = next;
    this.inMotion = true;
    return true;
  }

  /** Starts an accelerated, uninterrupted ride to the final destination. */
  rushToFinale(): boolean {
    if (this.rushing || this.committedToFinale || this.finished) return false;
    const remaining = JOURNEY_END - this.current;
    this.destination = JOURNEY_END;
    this.inMotion = true;
    this.rushing = true;
    this.rushStart = this.current;
    this.rushElapsed = 0;
    this.rushDuration = Math.max(RUSH_MIN_DURATION, RUSH_FULL_DURATION * (remaining / JOURNEY_END));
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
    if (this.rushing) {
      this.rushElapsed += dt;
      const t = Math.min(1, this.rushElapsed / this.rushDuration);
      // Cubic ease-in-out gives a brisk, readable cruise without an initial jump.
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      this.current = this.rushStart + (this.destination - this.rushStart) * eased;
      if (t >= 1) {
        this.current = this.destination;
        this.currentSpeed = 0;
        this.inMotion = false;
        this.rushing = false;
        return true;
      }
      this.currentSpeed = (this.current - previous) / dt;
      return false;
    }

    this.current += (this.destination - this.current) * (1 - Math.exp(-dt * FOLLOW_RATE));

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
    this.destination = at;
    this.currentSpeed = 0;
    this.inMotion = false;
    this.rushing = false;
    this.rushElapsed = 0;
    this.rushDuration = 0;
  }

  reset(): void {
    this.seek(0);
  }
}
