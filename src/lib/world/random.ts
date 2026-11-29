/**
 * Deterministic PRNG for build-time scatter. The paper grain, the leaf drifts,
 * and the flower beds then look the same on every load, and a screenshot can be
 * compared across builds.
 */
export function seeded(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}
