/** One slice of the world build. */
export type BuildStep = () => void | Promise<void>;

/**
 * Runs the build steps in order and stops at the first step that follows a
 * teardown.
 *
 * The build has async steps: the scenery build, the font wait, and the shader
 * precompile. `destroy` can run during any of them. The check must sit before
 * the next step allocates a layer, a buffer, or a DOM node, otherwise an
 * unmounted world keeps building into a scene that nobody renders. Returns true
 * only when every step ran to the end.
 */
export async function runBuildSteps(
  steps: readonly BuildStep[],
  isDestroyed: () => boolean,
  onStep?: (done: number, total: number) => void,
): Promise<boolean> {
  const total = steps.length;
  for (let i = 0; i < total; i++) {
    if (isDestroyed()) return false;
    await steps[i]();
    if (isDestroyed()) return false;
    onStep?.(i + 1, total);
  }
  return !isDestroyed();
}
