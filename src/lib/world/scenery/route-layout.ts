import type { SceneryContext } from '../scene-context';
import { stopX } from '../route/route';
import { Beehive, Bird, Bunny, Cat, Cow, Deer, Fox, Hedgehog, Owl, PondWithFrog, Snowman, Squirrel } from '../animals';
import { addAutumnUndergrowth } from './ground/autumn';
import { addSpringMeadowCluster } from './ground/meadow';
import { addFinaleMascots, type PortraitLoad } from './mascots';
import { addSummerMeadow } from './summer';
import { addBroadTree, type TreeShape, type TreeVariant } from './trees/broad-tree';
import { addFir, type FirSilhouette } from './trees/fir';
import { addFinaleTree } from './trees/finale-tree';

/** A planted paper object is this much taller than its listed forest height. */
const FOREST_FIR_SCALE = 1.1;

/** The figures of the route. The builder maps each name to its own module. */
type AnimalName =
  'deer' | 'snowman' | 'fox' | 'hedgehog' | 'bird' | 'pond' | 'cow' | 'beehive' | 'bunny' | 'squirrel' | 'cat' | 'owl';

/** A story stop holds a placed object at an offset from the stop, at a depth. */
interface PlacedAt {
  /** Story stop index; 0..6 are the stories and 7 is the finale. */
  stop: number;
  /** World x offset from the story stop. */
  offset: number;
  /** Depth along the route. */
  z: number;
}

/**
 * One row of the route. A placed object names a story stop, an offset, a
 * variant, and a depth. A season builder and the finale decor name only their
 * stop, because they build a whole section at once.
 */
export type RouteLayoutItem =
  | (PlacedAt & { variant: 'fir'; height: number; silhouette: FirSilhouette })
  | (PlacedAt & { variant: 'tree'; tree: TreeVariant; shape: TreeShape; scale: number })
  | (PlacedAt & { variant: 'animal'; animal: AnimalName })
  | (PlacedAt & { variant: 'meadow'; seed: number })
  | { variant: 'summer'; stop: number }
  | { variant: 'autumn-undergrowth'; stop: number }
  | { variant: 'finale-tree'; stop: number }
  | { variant: 'finale-mascots'; stop: number };

/** The route of the paper world, one row per object and one row per section. */
export const ROUTE_LAYOUT: RouteLayoutItem[] = [
  // Stop 0 (Winter start): a deer and four snowy firs.
  { variant: 'fir', stop: 0, offset: -6.2, z: -2.35, height: 3.2, silhouette: 'slender' },
  { variant: 'fir', stop: 0, offset: -3.6, z: -2.15, height: 3.35, silhouette: 'leaning' },
  { variant: 'animal', stop: 0, offset: 2.05, z: -1.08, animal: 'deer' },
  { variant: 'fir', stop: 0, offset: 7.0, z: -2.35, height: 3.2, silhouette: 'slender' },
  { variant: 'fir', stop: 0, offset: 10.1, z: -2.15, height: 3.25, silhouette: 'full' },

  // Stop 1 (iOS v4.5.15): the snowman and one leaning fir.
  { variant: 'animal', stop: 1, offset: 2.35, z: -1.04, animal: 'snowman' },
  { variant: 'fir', stop: 1, offset: 4.85, z: -2.2, height: 3.25, silhouette: 'leaning' },

  // Stop 2 (AdGuard on Meta Quest): a cool blooming spring orchard.
  { variant: 'tree', stop: 2, offset: -6.2, z: -2.55, tree: 'spring-blossom', shape: 'slender', scale: 0.98 },
  { variant: 'tree', stop: 2, offset: -3.6, z: -2.15, tree: 'spring-blossom', shape: 'rounded', scale: 1.02 },
  { variant: 'animal', stop: 2, offset: -2.75, z: -1.02, animal: 'fox' },
  { variant: 'animal', stop: 2, offset: 2.85, z: -1.02, animal: 'hedgehog' },
  { variant: 'tree', stop: 2, offset: 3.3, z: -2.7, tree: 'spring-green', shape: 'slender', scale: 1.0 },

  // Stop 3 (Browser Extension v5.4): blossoms, a bird, and the pond with its frog.
  { variant: 'tree', stop: 3, offset: -6.25, z: -2.35, tree: 'spring-blossom', shape: 'rounded', scale: 0.99 },
  { variant: 'tree', stop: 3, offset: -3.55, z: -2.8, tree: 'spring-blossom', shape: 'spreading', scale: 0.97 },
  { variant: 'animal', stop: 3, offset: -2.9, z: -1.45, animal: 'bird' },
  { variant: 'animal', stop: 3, offset: 3.05, z: -1.04, animal: 'pond' },
  { variant: 'meadow', stop: 2, offset: -5.3, z: -0.78, seed: 202604 },
  { variant: 'meadow', stop: 2, offset: -3.8, z: -1.3, seed: 202621 },
  { variant: 'meadow', stop: 2, offset: -1.4, z: -0.75, seed: 202638 },
  { variant: 'meadow', stop: 2, offset: -0.4, z: -1.45, seed: 202655 },
  { variant: 'meadow', stop: 3, offset: 0.75, z: -0.82, seed: 202672 },
  { variant: 'meadow', stop: 3, offset: 5.15, z: -0.85, seed: 202689 },
  { variant: 'meadow', stop: 3, offset: 5.95, z: -1.35, seed: 202706 },

  // Stop 4 (AdGuard for Windows v8.0): a meadow with a stream under a wooden bridge.
  { variant: 'summer', stop: 4 },
  { variant: 'animal', stop: 4, offset: -2.9, z: -1.04, animal: 'cow' },
  { variant: 'animal', stop: 4, offset: 2.95, z: -1.04, animal: 'beehive' },

  // Stop 5 (AdGuard Mini for Android v3.0): a bunny and a squirrel flank the story.
  { variant: 'tree', stop: 5, offset: -5.3, z: -2.15, tree: 'autumn-maple', shape: 'rounded', scale: 1.02 },
  { variant: 'tree', stop: 5, offset: 4.8, z: -2.65, tree: 'autumn-oak', shape: 'spreading', scale: 0.99 },
  { variant: 'animal', stop: 5, offset: -2.85, z: -0.98, animal: 'bunny' },
  { variant: 'animal', stop: 5, offset: 2.85, z: -1.02, animal: 'squirrel' },

  // Stop 6 (AdGuard Home 1.0): a cat and an owl flank the story.
  { variant: 'animal', stop: 6, offset: -2.85, z: -1.02, animal: 'cat' },
  { variant: 'animal', stop: 6, offset: 2.85, z: -1.4, animal: 'owl' },
  { variant: 'tree', stop: 6, offset: -4.9, z: -2.8, tree: 'autumn-birch', shape: 'slender', scale: 0.99 },
  { variant: 'tree', stop: 6, offset: 4.6, z: -2.15, tree: 'autumn-maple', shape: 'spreading', scale: 1.02 },
  { variant: 'autumn-undergrowth', stop: 6 },

  // The retro van passes one decorated tree and the three gift-givers.
  { variant: 'fir', stop: 7, offset: -4.35, z: -2.35, height: 3.2, silhouette: 'slender' },
  { variant: 'finale-tree', stop: 7 },
  { variant: 'finale-mascots', stop: 7 },
  { variant: 'fir', stop: 7, offset: 10.4, z: -2.1, height: 3.3, silhouette: 'full' },
  { variant: 'fir', stop: 7, offset: 13.1, z: -2.0, height: 3.15, silhouette: 'leaning' },
];

/** Adds one figure from the layout table. */
function addAnimal(ctx: SceneryContext, animal: AnimalName, x: number, z: number): void {
  switch (animal) {
    case 'deer':
      Deer.create(ctx, x, z);
      break;
    case 'snowman':
      Snowman.create(ctx, x, true, z);
      break;
    case 'fox':
      Fox.create(ctx, x, z);
      break;
    case 'hedgehog':
      Hedgehog.create(ctx, x, z);
      break;
    case 'bird':
      Bird.create(ctx, x, z);
      break;
    case 'pond':
      PondWithFrog.create(ctx, x, z);
      break;
    case 'cow':
      Cow.create(ctx, x, z);
      break;
    case 'beehive':
      Beehive.create(ctx, x, z);
      break;
    case 'bunny':
      Bunny.create(ctx, x, z);
      break;
    case 'squirrel':
      Squirrel.create(ctx, x, z);
      break;
    case 'cat':
      Cat.create(ctx, x, z);
      break;
    case 'owl':
      Owl.create(ctx, x, z);
      break;
  }
}

/**
 * Builds the whole route from the table, in order. One loop reads the data and
 * dispatches to the module of each variant, so a new object is a new row.
 */
export function buildRouteLayout(ctx: SceneryContext, portraits: PortraitLoad): void {
  for (const item of ROUTE_LAYOUT) {
    switch (item.variant) {
      case 'fir':
        addFir(
          ctx,
          stopX(item.stop) + item.offset,
          item.height * FOREST_FIR_SCALE,
          true,
          false,
          item.z,
          item.silhouette,
        );
        break;
      case 'tree':
        addBroadTree(ctx, stopX(item.stop) + item.offset, item.tree, item.scale, item.z, item.shape);
        break;
      case 'animal':
        addAnimal(ctx, item.animal, stopX(item.stop) + item.offset, item.z);
        break;
      case 'meadow':
        addSpringMeadowCluster(ctx, stopX(item.stop) + item.offset, item.z, item.seed);
        break;
      case 'summer':
        addSummerMeadow(ctx);
        break;
      case 'autumn-undergrowth':
        addAutumnUndergrowth(ctx);
        break;
      case 'finale-tree':
        addFinaleTree(ctx);
        break;
      case 'finale-mascots':
        addFinaleMascots(ctx, portraits.textures);
        break;
    }
  }
}
