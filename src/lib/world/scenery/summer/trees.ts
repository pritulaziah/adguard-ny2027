import type { PaperCanvas } from '../../scene-context';
import { addBroadTree } from '../trees/broad-tree';

/** Sunlit countryside summer trees flanking the meadow clear of the story and autumn. */
export function addSummerTrees(ctx: PaperCanvas, centerX: number): void {
  const left = addBroadTree(ctx, centerX - 4.65, 'summer-alder', 0.98, -2.25, 'spreading');
  left.group.name = 'summer-meadow-linden';
  const right = addBroadTree(ctx, centerX + 3.55, 'summer-birch', 0.96, -2.32, 'slender');
  right.group.name = 'summer-meadow-birch';
}
