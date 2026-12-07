import * as THREE from 'three';
import { GROUND_TOP_Y, TRACK_LENGTH } from '../route/route';
import type { PaperAssets } from '../paper/paper-assets';
import { GROUND_RAMP } from '../route/seasons';
import type { SceneryContext } from '../scene-context';
import type { DistantBirdSeason } from '../birds/distant-bird-season';
import { addDistantBirds } from './birds/distant-birds';
import { addDistantRidgeTrees } from './trees/ridge-trees';
import { addForegroundFraming } from './ground/foreground';
import { addPanoramaRidges } from './ground/ridges';
import { addSkyDetails } from './sky/sky';
import { addTransferStations } from './stations/transfers';
import { addTravelSurfaces } from './ground/surfaces';
import { buildRouteLayout } from './route-layout';
import { InteractionAnchors } from './interaction-anchors';
import { PaperSceneBuilder } from './paper-scene-builder';
import { PortraitLoad } from './mascots';
import { SkyFrame } from './sky/sky-frame';
import { Ladybirds } from './ground/ladybirds';
import type { PaperScene } from './paper-scene';

/** The paper world: the rendered scene, the figure anchors, and the late portraits. */
export interface PaperScenery {
  /** The scene tree, every part, and the moving subset. */
  scene: PaperScene;
  /** The interaction key of each figure and its anchor. */
  anchors: InteractionAnchors;
  /** Finale portraits; their download waits for the route to come near. */
  portraits: PortraitLoad;
  /** Bird season groups that own instanced buffers. */
  birds: DistantBirdSeason[];
  /** The phone sky rule: the decor drops and the flock rises on a phone frame. */
  sky: SkyFrame;
  ladybirds: Ladybirds;
}

/**
 * Original paper scenery. Each object module adds its own shapes along the
 * route, and `ROUTE_LAYOUT` places them. Every shape builds in one pass; only
 * the finale portraits wait for the route to come near them.
 */
export function createPaperScenery(assets: PaperAssets, cameraX: SceneryContext['cameraX']): PaperScenery {
  const portraits = new PortraitLoad();
  const builder = new PaperSceneBuilder(assets, cameraX);

  // Seamless panoramic ground extending back behind the near ridge (-3.35 .. +12.65).
  const groundDepth = 0.18;
  const ground = new THREE.Mesh(
    new THREE.BoxGeometry(TRACK_LENGTH + 90, groundDepth, 16),
    assets.seasonal(GROUND_RAMP),
  );
  ground.name = 'seasonal-paper-ground';
  // The top of the box is the ground level that the camera frames against.
  ground.position.set(TRACK_LENGTH / 2, GROUND_TOP_Y - groundDepth / 2, 4.65);
  builder.group.add(ground);

  // Multi-plane parallax backdrop: distant peaks, far rolling hills, near ridge, sky details.
  addPanoramaRidges(builder);
  addDistantRidgeTrees(builder);
  const sky = addSkyDetails(builder);
  const birds = addDistantBirds(builder);

  addTravelSurfaces(builder);
  addTransferStations(builder);
  buildRouteLayout(builder, portraits);
  const ladybirds = new Ladybirds(assets, builder.group);

  // Close foreground framing elements (bottom-edge foliage and snowbanks).
  addForegroundFraming(builder);

  return {
    scene: builder.finish(),
    anchors: builder.anchors,
    portraits,
    birds: birds.seasons,
    sky: new SkyFrame(sky, birds.flight),
    ladybirds,
  };
}
