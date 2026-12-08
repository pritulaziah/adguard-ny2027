import type * as THREE from 'three';
import type { WebGPURenderer } from 'three/webgpu';
import type { Interaction } from '../../content/i18n';
import type { PaperAssets } from '../paper/paper-assets';
import { createPaperScenery, type PaperScenery } from '../scenery';
import { SeasonalFleet } from '../vehicles/seasonal-fleet';
import type { BuildStep } from './build-steps';
import type { CameraRig } from './camera/camera';
import type { FigureInteractions } from './figure-interactions';
import { precompileRoute } from './precompile';
import type { StoryLayer } from './story/stories';

/** What the build produces and the frame loop keeps for the whole session. */
export interface WorldParts {
  paper: PaperScenery | null;
  fleet: SeasonalFleet | null;
}

/** The pieces that the build sequence reads and writes. */
export interface WorldBuildHost {
  readonly assets: PaperAssets;
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly renderer: WebGPURenderer;
  readonly rig: CameraRig;
  readonly stories: StoryLayer;
  readonly figures: FigureInteractions;
  readonly parts: WorldParts;
  readonly reduced: boolean;
  /** The GPU request that the stage runtime started before the world existed. */
  readonly rendererReady: Promise<void>;
  /** Restarts the gesture of one figure whose control the reader pressed. */
  activate(key: Interaction): void;
}

/**
 * The ordered build of the paper world.
 *
 * The shares are the measured cost of each step on a phone profile (390x844,
 * DPR 3, 4x CPU, 4 Mbps): the paper build is a third of the load, and a
 * counter over eight steps would report it as one eighth. The scene build and
 * the shader pass are one task each, so the sequence cannot be made smoother
 * by adding steps; it exists for order, teardown checks, and progress.
 */
export function createWorldSteps(host: WorldBuildHost): BuildStep[] {
  return [
    {
      run: () => {
        host.parts.paper = createPaperScenery(host.assets, host.rig.cameraX);
      },
      share: 550,
    },
    {
      run: () => {
        const paper = host.parts.paper;
        if (paper) host.scene.add(paper.scene.group);
      },
      share: 2,
    },
    {
      run: () => {
        const fleet = new SeasonalFleet(host.assets, host.scene);
        fleet.update(0, 1 / 60, 0, host.reduced);
        host.parts.fleet = fleet;
      },
      share: 15,
    },
    { run: () => host.stories.create(), share: 12 },
    {
      run: () => {
        const paper = host.parts.paper;
        if (!paper) return;
        host.figures.create(paper.anchors, paper.scene.group, host.activate);
      },
      share: 13,
    },
    { run: () => host.rendererReady, share: 215 },
    // Read the promise after the cards mount: a promise taken before the copy
    // exists can resolve before the card faces start to load.
    { run: () => document.fonts.ready.then(() => undefined), share: 130 },
    { run: () => precompileRoute(host.renderer, host.scene, host.camera), share: 660 },
  ];
}
