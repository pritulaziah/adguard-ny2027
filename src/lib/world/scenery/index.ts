import * as THREE from 'three';
import type { Interaction } from '../../content/i18n';
import { STORY_END, TRACK_LENGTH, stopX } from '../route/route';
import type { PaperAssets } from '../paper/paper-assets';
import { PaperDetail } from '../paper/paper-detail';
import { GROUND_RAMP } from '../route/seasons';
import { Beehive, Bird, Bunny, Cat, Cow, Deer, Fox, Hedgehog, Owl, PondWithFrog, Snowman, Squirrel } from '../animals';
import { isAnimated, motionFor, type PaperPart } from '../part-motion';
import type { SceneryContext } from '../scene-context';
import type { DistantBirdSeason } from '../birds/distant-bird-season';
import { addAutumnUndergrowth } from './ground/autumn';
import { addBroadTree } from './trees/broad-tree';
import { addFinaleTree } from './trees/finale-tree';
import { addFir } from './trees/fir';
import { addForegroundFraming } from './ground/foreground';
import { addSpringMeadowCluster } from './ground/meadow';
import { addFinaleMascots, PortraitLoad } from './mascots';
import { addDistantBirds } from './birds/distant-birds';
import { addDistantRidgeTrees } from './trees/ridge-trees';
import { addPanoramaRidges } from './ground/ridges';
import { addSkyDetails } from './sky/sky';
import { addSummerMeadow } from './summer';
import { addTransferStations } from './stations/transfers';
import { addTravelSurfaces } from './ground/surfaces';

export type { PaperPart } from '../part-motion';

export interface PaperSet {
  group: THREE.Group;
  /** Every registered part, including anchors that do not move. */
  parts: PaperPart[];
  /** Parts that need a motion call on each frame. */
  animated: PaperPart[];
  objects: Map<Interaction, THREE.Object3D>;
  /** Bird season groups that own instanced buffers. */
  birds: DistantBirdSeason[];
  /** Finale portraits; their download waits for the route to come near. */
  portraits: PortraitLoad;
}

const FOREST_FIR_SCALE = 1.1;

/**
 * Original paper scenery. Each object module adds its own shapes along the
 * route. Every shape builds in one pass; only the finale portraits wait for the
 * route to come near them.
 */
export function createPaperScenery(assets: PaperAssets, cameraX: SceneryContext['cameraX']): PaperSet {
  const portraits = new PortraitLoad();
  const group = new THREE.Group();
  group.name = 'adguard-paper-scenery';
  const parts: PaperPart[] = [];
  const animated: PaperPart[] = [];
  const objects = new Map<Interaction, THREE.Object3D>();
  const gesturePhases = new Map<Interaction, number>();
  const details: PaperDetail[] = [];
  const birds: DistantBirdSeason[] = [];

  function detail(name: string, x: number, z = -1.1, scale = 1, y = 0.34): PaperDetail {
    const object = new PaperDetail(assets, group, name, x, y, z, scale);
    details.push(object);
    return object;
  }

  function place(name: string, x: number, z = -1.1, scale = 1, y = 0.34): THREE.Group {
    const object = new THREE.Group();
    object.name = name;
    object.position.set(x, y, z);
    object.scale.setScalar(scale);
    group.add(object);
    return object;
  }

  function animate(mesh: THREE.Object3D, kind: PaperPart['kind'], key?: Interaction, sparkLift?: number): void {
    // A part moves on its own, so its local matrix must follow every frame.
    mesh.matrixAutoUpdate = true;
    mesh.updateWorldMatrix(true, false);
    let phase = parts.length * 0.73;
    if (key) {
      phase = gesturePhases.get(key) ?? phase;
      gesturePhases.set(key, phase);
      mesh.userData.gesturePhase = phase;
    }
    const part: PaperPart = {
      mesh,
      kind,
      position: mesh.position.clone(),
      rotation: mesh.rotation.clone(),
      scale: mesh.scale.clone(),
      phase,
      worldX: mesh.matrixWorld.elements[12],
      span: typeof mesh.userData.motionSpan === 'number' ? mesh.userData.motionSpan : undefined,
      key,
      sparkLift,
      // The motion binds here, once. The frame loop never selects a case.
      apply: motionFor(kind),
    };
    parts.push(part);
    if (isAnimated(part)) animated.push(part);
    if (key && !objects.has(key)) {
      mesh.name = key;
      objects.set(key, mesh);
    }
  }

  const ctx: SceneryContext = { assets, group, cameraX, detail, place, animate };

  // Seamless panoramic ground extending back behind the near ridge (-3.35 .. +12.65).
  const ground = new THREE.Mesh(new THREE.BoxGeometry(TRACK_LENGTH + 90, 0.18, 16), assets.seasonal(GROUND_RAMP));
  ground.name = 'seasonal-paper-ground';
  ground.position.set(TRACK_LENGTH / 2, 0.17, 4.65);
  group.add(ground);

  // Multi-plane parallax backdrop: distant peaks, far rolling hills, near ridge, sky details.
  addPanoramaRidges(ctx);
  addDistantRidgeTrees(ctx);
  addSkyDetails(ctx);
  birds.push(...addDistantBirds(ctx));

  addTravelSurfaces(ctx);
  addTransferStations(ctx);

  // Stop 0 (Winter start, x = 0.00): deer at +2.05.
  addFir(ctx, -6.2, 3.2 * FOREST_FIR_SCALE, true, false, -2.35, 'slender');
  addFir(ctx, -3.6, 3.35 * FOREST_FIR_SCALE, true, false, -2.15, 'leaning');
  new Deer(ctx, 2.05, -1.08);
  addFir(ctx, 7.0, 3.2 * FOREST_FIR_SCALE, true, false, -2.35, 'slender');
  addFir(ctx, 10.1, 3.25 * FOREST_FIR_SCALE, true, false, -2.15, 'full');

  // Stop 1 (iOS v4.5.15, winter, x = 12.65): snowman at +2.35.
  new Snowman(ctx, stopX(1) + 2.35, true, -1.04);
  addFir(ctx, stopX(1) + 4.85, 3.25 * FOREST_FIR_SCALE, true, false, -2.2, 'leaning');

  // Stop 2 (AdGuard on Meta Quest, spring, x = 25.30): cool blooming spring orchard.
  addBroadTree(ctx, stopX(2) - 6.2, 'spring-blossom', 0.98, -2.55, 'slender');
  addBroadTree(ctx, stopX(2) - 3.6, 'spring-blossom', 1.02, -2.15, 'rounded');
  new Fox(ctx, stopX(2) - 2.75, -1.02);
  new Hedgehog(ctx, stopX(2) + 2.85, -1.02);
  addBroadTree(ctx, stopX(2) + 3.3, 'spring-green', 1.0, -2.7, 'slender');

  // Stop 3 (Browser Extension v5.4, spring, x = 37.95): blossoms and pond with frog.
  addBroadTree(ctx, stopX(3) - 6.25, 'spring-blossom', 0.99, -2.35, 'rounded');
  addBroadTree(ctx, stopX(3) - 3.55, 'spring-blossom', 0.97, -2.8, 'spreading');
  new Bird(ctx, stopX(3) - 2.9, -1.45);
  new PondWithFrog(ctx, stopX(3) + 3.05, -1.04);
  const meadowSpots: Array<[number, number]> = [
    [-5.3, -0.78],
    [-3.8, -1.3],
    [-1.4, -0.75],
    [-0.4, -1.45],
    [0.75, -0.82],
    [5.15, -0.85],
    [5.95, -1.35],
  ];
  meadowSpots.forEach(([dx, dz], idx) =>
    addSpringMeadowCluster(ctx, (dx < 0 ? stopX(2) : stopX(3)) + dx, dz, 202604 + idx * 17),
  );

  // Stop 4 (AdGuard for Windows v8.0, summer): meadow with a stream beneath a shallow wooden bridge.
  addSummerMeadow(ctx);
  new Cow(ctx, stopX(4) - 2.9, -1.04);
  new Beehive(ctx, stopX(4) + 2.95, -1.04);

  // Stop 5 (AdGuard Mini for Android v3.0, autumn): bunny and squirrel flank the story.
  addBroadTree(ctx, stopX(5) - 5.3, 'autumn-maple', 1.02, -2.15, 'rounded');
  addBroadTree(ctx, stopX(5) + 4.8, 'autumn-oak', 0.99, -2.65, 'spreading');
  new Bunny(ctx, stopX(5) - 2.85, -0.98);
  new Squirrel(ctx, stopX(5) + 2.85, -1.02);

  // Stop 6 (AdGuard Home 1.0, autumn): cat and owl flank the story.
  new Cat(ctx, stopX(6) - 2.85, -1.02);
  new Owl(ctx, stopX(6) + 2.85, -1.4);
  addBroadTree(ctx, stopX(6) - 4.9, 'autumn-birch', 0.99, -2.8, 'slender');
  addBroadTree(ctx, stopX(6) + 4.6, 'autumn-maple', 1.02, -2.15, 'spreading');
  addAutumnUndergrowth(ctx);

  // The retro van passes one decorated tree and the three gift-givers.
  addFir(ctx, STORY_END - 4.35, 3.2 * FOREST_FIR_SCALE, true, false, -2.35, 'slender');
  addFinaleTree(ctx);
  addFinaleMascots(ctx, portraits.textures);
  addFir(ctx, STORY_END + 10.4, 3.3 * FOREST_FIR_SCALE, true, false, -2.1, 'full');
  addFir(ctx, STORY_END + 13.1, 3.15 * FOREST_FIR_SCALE, true, false, -2.0, 'leaning');

  // Close foreground framing elements (bottom-edge foliage and snowbanks).
  addForegroundFraming(ctx);

  // Every detail and part builds one mesh. Static groups bake into their owner.
  for (const object of details) object.build();

  return { group, parts, animated, objects, birds, portraits };
}
