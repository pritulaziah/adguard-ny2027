import type { SceneryContext } from '../scene-context';
import type { Interaction } from '../../content/i18n';
import { Snail, type SnailShell } from '../animals/figures/snail';
import { stopX } from '../route/route';
import {
  Bear,
  Beehive,
  Badger,
  Bunny,
  Cat,
  Cow,
  Deer,
  Fox,
  Hedgehog,
  Mouse,
  Owl,
  Penguin,
  PondWithFrog,
  Rooster,
  Sheep,
  Snowman,
  Squirrel,
  Stork,
  Goat,
  Reindeer,
} from '../animals';
import { addAutumnUndergrowth } from './ground/autumn';
import { addAutumnHarvestCrate, addAutumnPumpkinPatch, addAutumnScarecrow } from './ground/autumn-props';
import { addSpringMeadowCluster } from './ground/meadow';
import { addWinterSnowStump } from './ground/winter-props';
import { addFinaleMascots, type PortraitLoad } from './mascots';
import { addSummerBridgeScene, addSummerMeadow } from './summer';
import { addSummerButterflies } from './summer/butterflies';
import { addSummerHayBale } from './summer/meadow-props';
import {
  addSummerFlowerBarrow,
  addSummerFlowerFence,
  addSummerGardenBench,
  addSummerPastureCorner,
  addSummerWateringCan,
  addSummerWildflowerBed,
} from './summer/pasture-props';
import { addBroadTree, type TreeShape, type TreeVariant } from './trees/broad-tree';
import { addFir, type FirSilhouette } from './trees/fir';
import { addFinaleTree } from './trees/finale-tree';

/** A planted paper object is this much taller than its listed forest height. */
const FOREST_FIR_SCALE = 1.1;

/** The figures of the route. The builder maps each name to its own module. */
type AnimalName = Exclude<Interaction, 'frog'> | 'pond';

/** Seasonal surrounding props placed beside stories and animals. */
type PropName =
  | 'winter-stump'
  | 'summer-flower-fence'
  | 'summer-bench'
  | 'summer-pasture'
  | 'summer-barrow'
  | 'summer-wildflowers'
  | 'summer-watering-can'
  | 'summer-hay'
  | 'autumn-scarecrow'
  | 'autumn-pumpkins'
  | 'autumn-crate';

/** A story stop holds a placed object at an offset from the stop, at a depth. */
interface PlacedAt {
  /** Story stop index; 0 is welcome, 1..9 are the stories, and 10 is the finale. */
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
type RouteLayoutItem =
  | (PlacedAt & { variant: 'fir'; height: number; silhouette: FirSilhouette })
  | (PlacedAt & { variant: 'tree'; tree: TreeVariant; shape: TreeShape; scale: number })
  | (PlacedAt & { variant: 'animal'; animal: AnimalName })
  | (PlacedAt & { variant: 'prop'; prop: PropName; seed?: number; scale?: number })
  | (PlacedAt & { variant: 'meadow'; seed: number })
  | (PlacedAt & { variant: 'snail'; scale: number; shell: SnailShell })
  | { variant: 'summer'; stop: number }
  | { variant: 'summer-bridge' }
  | { variant: 'summer-butterflies' }
  | { variant: 'autumn-undergrowth'; stop: number }
  | { variant: 'finale-tree'; stop: number }
  | { variant: 'finale-mascots'; stop: number };

/** The route of the paper world, one row per object and one row per section. */
export const ROUTE_LAYOUT: RouteLayoutItem[] = [
  // Stop 0 (Winter start): a reindeer and four snowy firs.
  { variant: 'fir', stop: 0, offset: -6.2, z: -2.35, height: 3.2, silhouette: 'slender' },
  { variant: 'fir', stop: 0, offset: -3.6, z: -2.15, height: 3.35, silhouette: 'leaning' },
  { variant: 'animal', stop: 0, offset: 2.05, z: -1.95, animal: 'reindeer' },
  { variant: 'fir', stop: 0, offset: 7.0, z: -2.35, height: 3.2, silhouette: 'slender' },
  { variant: 'fir', stop: 0, offset: 10.1, z: -2.15, height: 3.25, silhouette: 'full' },

  // Stop 1 (TrustTunnel): penguin, snowman, and snow-capped stump.
  { variant: 'animal', stop: 1, offset: -2.85, z: 0.08, animal: 'penguin' },
  { variant: 'animal', stop: 1, offset: 2.35, z: -1.9, animal: 'snowman' },
  { variant: 'prop', stop: 1, offset: 3.85, z: -2.05, prop: 'winter-stump' },
  { variant: 'fir', stop: 1, offset: 4.85, z: -2.2, height: 3.25, silhouette: 'leaning' },

  // Stop 2 (AdGuard on Meta Quest): a fox and a badger in a blooming spring orchard.
  { variant: 'tree', stop: 2, offset: -6.2, z: -2.55, tree: 'spring-blossom', shape: 'slender', scale: 0.98 },
  { variant: 'tree', stop: 2, offset: -3.6, z: -2.15, tree: 'spring-blossom', shape: 'rounded', scale: 1.02 },
  { variant: 'animal', stop: 2, offset: -2.75, z: -1.9, animal: 'fox' },
  { variant: 'animal', stop: 2, offset: 2.85, z: 0.1, animal: 'badger' },
  { variant: 'tree', stop: 2, offset: 3.3, z: -2.7, tree: 'spring-green', shape: 'slender', scale: 1.0 },

  // Stop 3 (Browser Extension v5.4): a spotted deer and the pond with its frog.
  { variant: 'tree', stop: 3, offset: -6.25, z: -2.35, tree: 'spring-blossom', shape: 'rounded', scale: 0.99 },
  { variant: 'tree', stop: 3, offset: -3.55, z: -2.8, tree: 'spring-blossom', shape: 'spreading', scale: 0.97 },
  { variant: 'animal', stop: 3, offset: -2.9, z: -1.95, animal: 'deer' },
  { variant: 'animal', stop: 3, offset: 3.05, z: 0.12, animal: 'pond' },
  { variant: 'meadow', stop: 2, offset: -5.3, z: 0.25, seed: 202604 },
  { variant: 'meadow', stop: 2, offset: -3.8, z: -2.05, seed: 202621 },
  { variant: 'meadow', stop: 2, offset: -1.4, z: 0.25, seed: 202638 },
  { variant: 'meadow', stop: 2, offset: -0.4, z: -2.05, seed: 202655 },
  { variant: 'meadow', stop: 3, offset: 0.75, z: 0.25, seed: 202672 },
  { variant: 'meadow', stop: 3, offset: 5.15, z: 0.25, seed: 202689 },
  { variant: 'meadow', stop: 3, offset: 5.95, z: -2.05, seed: 202706 },

  // Stop 4 (App exclusions on Android TV): sheep, stork, wildflowers, fence, and riverside bench.
  { variant: 'tree', stop: 4, offset: -4.9, z: -2.45, tree: 'summer-birch', shape: 'slender', scale: 0.99 },
  { variant: 'tree', stop: 4, offset: 4.4, z: -2.35, tree: 'summer-alder', shape: 'rounded', scale: 1.0 },
  { variant: 'prop', stop: 4, offset: -4.25, z: -2.05, prop: 'summer-flower-fence', seed: 202641 },
  { variant: 'prop', stop: 4, offset: -4.1, z: -1.85, prop: 'summer-hay', scale: 0.86 },
  { variant: 'animal', stop: 4, offset: -2.85, z: 0.08, animal: 'sheep' },
  { variant: 'prop', stop: 4, offset: -1.55, z: 0.25, prop: 'summer-wildflowers', seed: 202642 },
  { variant: 'prop', stop: 4, offset: 1.55, z: 0.25, prop: 'summer-wildflowers', seed: 202643 },
  { variant: 'animal', stop: 4, offset: 2.85, z: -1.9, animal: 'stork' },
  { variant: 'prop', stop: 4, offset: 4.15, z: -2.05, prop: 'summer-bench' },
  { variant: 'prop', stop: 4, offset: 0.95, z: -0.2, prop: 'summer-watering-can', scale: 1.2 },

  // Stops 4 and 5: the summer bridge and river stand between the two stories.
  { variant: 'summer-bridge' },
  { variant: 'summer-butterflies' },

  // Stop 5 (Accessibility for desktop VPN apps): goat, rooster, pasture corner, and flower barrow.
  { variant: 'tree', stop: 5, offset: -3.7, z: -2.15, tree: 'summer-alder', shape: 'rounded', scale: 1.02 },
  { variant: 'tree', stop: 5, offset: 4.8, z: -2.65, tree: 'summer-birch', shape: 'spreading', scale: 0.99 },
  { variant: 'prop', stop: 5, offset: -3.9, z: -2.05, prop: 'summer-pasture' },
  { variant: 'animal', stop: 5, offset: -2.85, z: 0.08, animal: 'goat' },
  { variant: 'prop', stop: 5, offset: -1.55, z: 0.25, prop: 'summer-wildflowers', seed: 202651 },
  { variant: 'prop', stop: 5, offset: 1.55, z: 0.25, prop: 'summer-wildflowers', seed: 202652 },
  { variant: 'animal', stop: 5, offset: 2.85, z: -1.85, animal: 'rooster' },
  { variant: 'prop', stop: 5, offset: 4.25, z: -2.05, prop: 'summer-barrow' },

  // Stop 6 (AdGuard for Windows v8.0): the whole summer meadow scene.
  { variant: 'summer', stop: 6 },
  { variant: 'animal', stop: 6, offset: -2.9, z: 0.08, animal: 'cow' },
  { variant: 'animal', stop: 6, offset: 2.95, z: -1.85, animal: 'bear' },
  { variant: 'animal', stop: 6, offset: 4.4, z: -2.25, animal: 'beehive' },

  // Stop 7 (AdGuard Mini for Android v3.0): bunny, squirrel, and woodland floor.
  { variant: 'tree', stop: 7, offset: -5.1, z: -2.2, tree: 'autumn-maple', shape: 'rounded', scale: 1.0 },
  { variant: 'tree', stop: 7, offset: 4.9, z: -2.6, tree: 'autumn-oak', shape: 'spreading', scale: 1.0 },
  { variant: 'animal', stop: 7, offset: -2.85, z: 0.08, animal: 'bunny' },
  { variant: 'animal', stop: 7, offset: 2.85, z: -1.85, animal: 'squirrel' },
  { variant: 'autumn-undergrowth', stop: 7 },
  { variant: 'snail', stop: 7, offset: -0.9, z: 0.65, scale: 0.65, shell: 'terracotta' },

  // Stop 8 (Ad Blocker Developer Summit 2026): cat, mouse, scarecrow, and pumpkins.
  { variant: 'tree', stop: 8, offset: -5.2, z: -2.25, tree: 'autumn-birch', shape: 'slender', scale: 1.0 },
  { variant: 'tree', stop: 8, offset: 4.7, z: -2.5, tree: 'autumn-maple', shape: 'rounded', scale: 1.0 },
  { variant: 'prop', stop: 8, offset: -4.7, z: -2.05, prop: 'autumn-scarecrow' },
  { variant: 'animal', stop: 8, offset: -2.85, z: -1.85, animal: 'cat' },
  { variant: 'prop', stop: 8, offset: -1.55, z: 0.25, prop: 'autumn-pumpkins', scale: 0.92 },
  { variant: 'animal', stop: 8, offset: 2.85, z: 0.1, animal: 'mouse' },
  { variant: 'snail', stop: 8, offset: 0.8, z: 0.65, scale: 0.65, shell: 'ochre' },

  // Stop 9 (AdGuard Home 1.0): owl beside the autumn oak, hedgehog, harvest crate, and pumpkins.
  // The oak stands by the owl, so the finale frame holds only winter trees.
  { variant: 'tree', stop: 9, offset: -5.0, z: -2.3, tree: 'autumn-maple', shape: 'spreading', scale: 1.0 },
  { variant: 'tree', stop: 9, offset: -2.1, z: -2.15, tree: 'autumn-oak', shape: 'rounded', scale: 1.0 },
  { variant: 'prop', stop: 9, offset: -4.65, z: -2.05, prop: 'autumn-crate' },
  { variant: 'animal', stop: 9, offset: -2.85, z: -2.05, animal: 'owl' },
  { variant: 'prop', stop: 9, offset: 1.4, z: 0.25, prop: 'autumn-pumpkins', scale: 0.86 },
  { variant: 'animal', stop: 9, offset: 2.85, z: 0.08, animal: 'hedgehog' },
  { variant: 'snail', stop: 9, offset: -0.7, z: 0.6, scale: 0.65, shell: 'chestnut' },

  // The retro van passes one decorated tree and the three gift-givers.
  { variant: 'fir', stop: 10, offset: -2.7, z: -2.35, height: 3.2, silhouette: 'slender' },
  { variant: 'finale-tree', stop: 10 },
  { variant: 'finale-mascots', stop: 10 },
  { variant: 'fir', stop: 10, offset: 7.5, z: -2.1, height: 3.3, silhouette: 'full' },
  { variant: 'fir', stop: 10, offset: 10.2, z: -2.0, height: 3.15, silhouette: 'leaning' },
];

const ANIMALS: Record<AnimalName, (ctx: SceneryContext, x: number, z: number) => void> = {
  deer: (ctx, x, z) => Deer.create(ctx, x, z),
  penguin: (ctx, x, z) => Penguin.create(ctx, x, z),
  snowman: (ctx, x, z) => Snowman.create(ctx, x, true, z),
  fox: (ctx, x, z) => Fox.create(ctx, x, z),
  hedgehog: (ctx, x, z) => Hedgehog.create(ctx, x, z),
  badger: (ctx, x, z) => Badger.create(ctx, x, z),
  pond: (ctx, x, z) => PondWithFrog.create(ctx, x, z),
  sheep: (ctx, x, z) => Sheep.create(ctx, x, z),
  stork: (ctx, x, z) => Stork.create(ctx, x, z),
  bear: (ctx, x, z) => Bear.create(ctx, x, z),
  rooster: (ctx, x, z) => Rooster.create(ctx, x, z),
  cow: (ctx, x, z) => Cow.create(ctx, x, z),
  beehive: (ctx, x, z) => Beehive.create(ctx, x, z),
  bunny: (ctx, x, z) => Bunny.create(ctx, x, z),
  squirrel: (ctx, x, z) => Squirrel.create(ctx, x, z),
  cat: (ctx, x, z) => Cat.create(ctx, x, z),
  mouse: (ctx, x, z) => Mouse.create(ctx, x, z),
  goat: (ctx, x, z) => Goat.create(ctx, x, z),
  reindeer: (ctx, x, z) => Reindeer.create(ctx, x, z),
  owl: (ctx, x, z) => Owl.create(ctx, x, z),
};

const PROPS: Record<PropName, (ctx: SceneryContext, x: number, z: number, seed: number, scale: number) => void> = {
  'winter-stump': (ctx, x, z) => addWinterSnowStump(ctx, x, z),
  'summer-flower-fence': (ctx, x, z, seed) => addSummerFlowerFence(ctx, x, z, seed),
  'summer-bench': (ctx, x, z) => addSummerGardenBench(ctx, x, z),
  'summer-pasture': (ctx, x, z) => addSummerPastureCorner(ctx, x, z),
  'summer-barrow': (ctx, x, z) => addSummerFlowerBarrow(ctx, x, z),
  'summer-wildflowers': (ctx, x, z, seed) => addSummerWildflowerBed(ctx, x, z, seed),
  'summer-watering-can': (ctx, x, z, _seed, scale) => addSummerWateringCan(ctx, x, z, scale),
  'summer-hay': (ctx, x, z, _seed, scale) => addSummerHayBale(ctx, { x, z, scale }),
  'autumn-scarecrow': (ctx, x, z) => addAutumnScarecrow(ctx, x, z),
  'autumn-pumpkins': (ctx, x, z, _seed, scale) => addAutumnPumpkinPatch(ctx, x, z, scale),
  'autumn-crate': (ctx, x, z) => addAutumnHarvestCrate(ctx, x, z),
};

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
        ANIMALS[item.animal](ctx, stopX(item.stop) + item.offset, item.z);
        break;
      case 'prop':
        PROPS[item.prop](ctx, stopX(item.stop) + item.offset, item.z, item.seed ?? 202601, item.scale ?? 1);
        break;
      case 'meadow':
        addSpringMeadowCluster(ctx, stopX(item.stop) + item.offset, item.z, item.seed);
        break;
      case 'snail':
        Snail.create(ctx, { x: stopX(item.stop) + item.offset, z: item.z, scale: item.scale, shell: item.shell });
        break;
      case 'summer':
        addSummerMeadow(ctx, stopX(item.stop));
        break;
      case 'summer-bridge':
        addSummerBridgeScene(ctx);
        break;
      case 'summer-butterflies':
        addSummerButterflies(ctx);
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
