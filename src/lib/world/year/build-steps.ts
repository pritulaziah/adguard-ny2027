/** One slice of the world build. */
export interface BuildStep {
  /** The work of this slice. */
  run: () => void | Promise<void>;
  /**
   * The measured cost of this slice in milliseconds. The runner normalizes the
   * shares, so a slice that takes a third of the build time moves the progress
   * a third of the way. A missing share counts as one unit.
   */
  share?: number;
}

/** A share of zero, a negative share, or no share counts as one unit. */
function shareOf(step: BuildStep): number {
  const share = step.share ?? 1;
  return Number.isFinite(share) && share > 0 ? share : 1;
}

/**
 * Runs the build steps in order and stops at the first step that follows a
 * teardown.
 *
 * Most steps are synchronous, so a step boundary is a microtask and not a
 * frame: a run of synchronous steps shares one task and the browser paints
 * once after it. Only a step that awaits real work, such as the GPU device,
 * the fonts, or the shader pass, gives the browser a frame. A measured task
 * boundary or a frame boundary between steps left the longest frame unchanged
 * and added 110 to 380 ms, because the longest frame comes from one atomic
 * step and not from a boundary. `onStep` reports the completed share of the
 * build, so the progress follows the cost of the steps and not their count.
 *
 * `destroy` can run during any step. The check must sit before the next step
 * allocates a layer, a buffer, or a DOM node, otherwise an unmounted world
 * keeps building into a scene that nobody renders. Returns true only when
 * every step ran to the end.
 */
export async function runBuildSteps(
  steps: readonly BuildStep[],
  isDestroyed: () => boolean,
  onStep?: (progress: number) => void,
): Promise<boolean> {
  const total = steps.reduce((sum, step) => sum + shareOf(step), 0);
  let done = 0;
  for (const step of steps) {
    if (isDestroyed()) return false;
    await step.run();
    if (isDestroyed()) return false;
    done += shareOf(step);
    onStep?.(done / total);
  }
  return !isDestroyed();
}
