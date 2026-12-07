import type { CanvasAndAnimator, PaperSurface } from '../../scene-context';
import { addSummerBridge } from './bridge';
import { addDistantRiver } from './distant-river';
import { addSummerMeadowProps } from './meadow-props';
import { addSummerTrees } from './trees';

/** The river and its wooden bridge, placed once between the two summer stories. */
export function addSummerBridgeScene(ctx: CanvasAndAnimator & Pick<PaperSurface, 'assets'>): void {
  addDistantRiver(ctx);
  addSummerBridge(ctx);
}

/** Trees, fences, a hay bale, and sunflowers around one summer story. */
export function addSummerMeadow(ctx: CanvasAndAnimator & Pick<PaperSurface, 'assets'>, centerX: number): void {
  addSummerTrees(ctx, centerX);
  addSummerMeadowProps(ctx, centerX);
}
