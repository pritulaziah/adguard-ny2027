import { ROAD_Z } from '../../route/route';
import { SUMMER_BRIDGE_X } from '../../route/summer-bridge';

/** World Y of the summer river water surface on the meadow floor and under the bridge. */
export const RIVER_WATER_Y = 0.282;

/** Horizon end of the stream, tucked behind `torn-paper-distant-peaks` (z = -7.6). */
export const RIVER_FAR_Z = -7.65;

/** Foreground end of the stream in front of the summer bridge. */
export const RIVER_NEAR_Z = 2.2;

/** Depth where the river begins its gentle perspective climb up the distant valley. */
export const RIVER_RISE_START_Z = -2.4;

/** Maximum rise at the horizon so the stream meets the distant mountain valley line. */
const RIVER_HORIZON_RISE = 0.44;

/** Depth of the near and far ridge planes where the summer valley opens. */
export const NEAR_RIDGE_Z = -3.1;
export const FAR_RIDGE_Z = -5.2;

/** One sample along the summer river centerline, in bridge-local X and world Y/Z. */
export interface RiverSample {
  /** Local X relative to `SUMMER_BRIDGE_X`. */
  x: number;
  /** World Y height of the water surface at this depth. */
  y: number;
  /** World Z coordinate. */
  z: number;
  /** Half-width of the water surface along X at this depth. */
  halfWidth: number;
  /** Local centerline slope dx/dz at this depth. */
  slope: number;
}

// Knots [worldZ, localX] from horizon to foreground.
// Broad bends leave the water visible right of the van and pass beneath the
// bridge before one shallow turn into the foreground.
const KNOTS: ReadonlyArray<readonly [number, number]> = [
  [RIVER_FAR_Z, 2.05],
  [-5.8, 1.4],
  [-4.3, 2.3],
  [-2.6, 1.3],
  [ROAD_Z, 0],
  [0, -0.3],
  [1.2, -0.5],
  [RIVER_NEAR_Z, -0.15],
];

// Catmull-Rom slopes dx/dz at each knot for a smooth meander without kinks.
const SLOPES: ReadonlyArray<number> = KNOTS.map(([z, x], index) => {
  const prev = KNOTS[Math.max(0, index - 1)];
  const next = KNOTS[Math.min(KNOTS.length - 1, index + 1)];
  if (index === 0) return (next[1] - x) / (next[0] - z);
  if (index === KNOTS.length - 1) return (x - prev[1]) / (z - prev[0]);
  return (next[1] - prev[1]) / (next[0] - prev[0]);
});

function locateSegment(z: number): { segment: number; u: number; span: number } {
  const clamped = Math.max(RIVER_FAR_Z, Math.min(RIVER_NEAR_Z, z));
  let segment = KNOTS.length - 2;
  for (let i = 0; i < KNOTS.length - 1; i++) {
    if (clamped <= KNOTS[i + 1][0]) {
      segment = i;
      break;
    }
  }
  const span = KNOTS[segment + 1][0] - KNOTS[segment][0];
  return { segment, u: (clamped - KNOTS[segment][0]) / span, span };
}

/** Local X of the river centerline at a given world Z. */
export function riverCenterX(z: number): number {
  const { segment, u, span } = locateSegment(z);
  const x0 = KNOTS[segment][1];
  const x1 = KNOTS[segment + 1][1];
  const u2 = u * u;
  const u3 = u2 * u;
  const h00 = 2 * u3 - 3 * u2 + 1;
  const h10 = u3 - 2 * u2 + u;
  const h01 = -2 * u3 + 3 * u2;
  const h11 = u3 - u2;
  return h00 * x0 + h10 * span * SLOPES[segment] + h01 * x1 + h11 * span * SLOPES[segment + 1];
}

/** Local centerline slope dx/dz at a given world Z. */
export function riverSlopeX(z: number): number {
  const { segment, u, span } = locateSegment(z);
  const x0 = KNOTS[segment][1];
  const x1 = KNOTS[segment + 1][1];
  const u2 = u * u;
  const dh00 = 6 * u2 - 6 * u;
  const dh10 = 3 * u2 - 4 * u + 1;
  const dh01 = -6 * u2 + 6 * u;
  const dh11 = 3 * u2 - 2 * u;
  return (dh00 * x0 + dh01 * x1) / span + dh10 * SLOPES[segment] + dh11 * SLOPES[segment + 1];
}

/** World Y of the river water surface: flat through the meadow and bridge, gently rising up the far valley. */
export function riverYAtZ(z: number): number {
  if (z >= RIVER_RISE_START_Z) return RIVER_WATER_Y;
  const clamped = Math.max(RIVER_FAR_Z, z);
  const u = (RIVER_RISE_START_Z - clamped) / (RIVER_RISE_START_Z - RIVER_FAR_Z);
  return RIVER_WATER_Y + RIVER_HORIZON_RISE * Math.pow(u, 1.35);
}

/** Normalized progress along the stream: 0 at the horizon, 1 at the foreground. */
export function riverProgressAtZ(z: number): number {
  return Math.max(0, Math.min(1, (z - RIVER_FAR_Z) / (RIVER_NEAR_Z - RIVER_FAR_Z)));
}

/** Half-width of the water ribbon at a given normalized progress t in [0, 1]. */
export function riverHalfWidth(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return 0.1 + 0.56 * Math.pow(clamped, 1.25);
}

/** Samples the summer river centerline, surface height, half-width, and slope for t in [0, 1]. */
export function sampleRiver(t: number): RiverSample {
  const clamped = Math.max(0, Math.min(1, t));
  const z = RIVER_FAR_Z + (RIVER_NEAR_Z - RIVER_FAR_Z) * clamped;
  return { x: riverCenterX(z), y: riverYAtZ(z), z, halfWidth: riverHalfWidth(clamped), slope: riverSlopeX(z) };
}

/** World X where the river crosses the near ridge plane. */
export const RIVER_NEAR_RIDGE_X = SUMMER_BRIDGE_X + riverCenterX(NEAR_RIDGE_Z);

/** World X where the river crosses the far ridge plane. */
export const RIVER_FAR_RIDGE_X = SUMMER_BRIDGE_X + riverCenterX(FAR_RIDGE_Z);
