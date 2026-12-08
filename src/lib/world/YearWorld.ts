import * as THREE from 'three';
import type { WebGPURenderer } from 'three/webgpu';
import { get } from 'svelte/store';
import type { Interaction } from '../content/i18n';
import { needsMotionStart, type JourneyStore } from './journey-state';
import { PaperAssets } from './paper/paper-assets';
import { seeded } from './random';
import { createFloor } from './scenery/ground/floor';
import { createSkyWall } from './scenery/sky/sky-wall';
import { JOURNEY_END, JourneyMotion, STOP_COUNT, stopIndexAt } from './route/route';
import { runBuildSteps } from './year/build-steps';
import { createWorldSteps, type WorldParts } from './year/world-build';
import { clampDelta } from './year/frame-delta';
import { CameraRig } from './year/camera/camera';
import { CameraSettle } from './year/camera/camera-settle';
import { FinaleStage } from './year/finale/finale-stage';
import { WorldInput, STEP_LIMIT } from './year/input';
import { OverlayState } from './year/overlay-state';
import { FigureInteractions } from './year/figure-interactions';
import { StoryLayer } from './year/story/stories';
import { WeatherLayer } from './year/weather/weather-layer';
import { disposeSceneResources } from './year/dispose-scene';
import { PartFrames } from './year/part-frames';
import { WorldPhase } from './year/world-phase';

/** Build-time seed of the weather particles, so a screenshot compares across loads. */
const WEATHER_SEED = 20261129;

interface WorldHost {
  renderer: WebGPURenderer;
  /** The GPU request that the stage runtime started before this world existed. */
  rendererReady: Promise<void>;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  layer: HTMLDivElement;
  journey: JourneyStore;
  /** Owned by the shell, which also pauses the frame loop for it. */
  overlay: OverlayState;
  onerror: () => void;
}

export class YearWorld {
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly motion = new JourneyMotion();
  private renderer: WebGPURenderer;
  private readonly rendererReady: Promise<void>;
  private journey: JourneyStore;
  private onerror: () => void;
  /** The one owner of every shared paper resource of this world. */
  private readonly assets = new PaperAssets();
  /** What the build produces and the frame loop keeps. */
  private readonly parts: WorldParts = { paper: null, fleet: null };
  private readonly weather: WeatherLayer;
  /** The shell owns the subscriptions; the world only reads the state. */
  private readonly overlay: OverlayState;
  private readonly settle = new CameraSettle();
  private readonly finale: FinaleStage;
  private rig: CameraRig;
  private stories: StoryLayer;
  private figures: FigureInteractions;
  private input: WorldInput;
  private time = 0;
  /** One lifecycle for the whole world, instead of a ready and a disposed flag. */
  private readonly phase = new WorldPhase();
  private started: Promise<boolean> | null = null;
  private readonly partFrames = new PartFrames();
  private reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor(host: WorldHost) {
    this.scene = host.scene;
    this.camera = host.camera;
    this.renderer = host.renderer;
    this.rendererReady = host.rendererReady;
    this.journey = host.journey;
    this.overlay = host.overlay;
    this.onerror = host.onerror;
    this.rig = new CameraRig(host.camera, this.reduced);
    this.scene.background = this.rig.background;
    this.stories = new StoryLayer(host.layer);
    this.figures = new FigureInteractions(host.layer, host.camera);
    createSkyWall(this.assets, this.scene, this.rig.cameraX);
    createFloor(this.assets, this.scene);
    this.weather = new WeatherLayer(this.scene, this.reduced, seeded(WEATHER_SEED));
    this.finale = new FinaleStage(this.assets, this.scene, this.camera, this.rig, this.reduced);
    this.input = new WorldInput({
      scrollBy: (units, limit) => this.scrollBy(units, limit),
      setPointer: (x, y) => this.rig.setPointer(x, y),
      canScroll: () => this.canScroll(),
    });
  }

  /**
   * Begins the build and starts listening. Resolves true once the world is live,
   * false when the build was stopped or failed; a failure reports through
   * `onerror`. A second call returns the same promise.
   */
  start(): Promise<boolean> {
    this.started ??= this.begin();
    return this.started;
  }

  private async begin(): Promise<boolean> {
    if (!this.phase.begin()) return false;
    this.input.bind();
    this.rig.update(1, true, 0, 0);
    try {
      return await this.load();
    } catch (cause) {
      if (this.phase.stopped) return false;
      console.error('The paper world could not load.', cause);
      this.onerror();
      return false;
    }
  }

  /** One decision for every input path: the route is live and no overlay covers it. */
  private canScroll(): boolean {
    return this.phase.live && !this.motion.committedToFinale && !this.overlay.open;
  }

  /** Restarts the gesture of one figure whose control the reader pressed. */
  private activate = (key: Interaction): void => {
    const paper = this.parts.paper;
    if (!paper) return;
    for (const part of paper.scene.animated) {
      if (part.key === key) part.startedAt = this.time;
    }
  };

  private async load(): Promise<boolean> {
    // A stop can run during any await, and `runBuildSteps` then stops the
    // sequence before the next step allocates a layer or a buffer.
    const finished = await runBuildSteps(
      createWorldSteps({
        assets: this.assets,
        scene: this.scene,
        camera: this.camera,
        renderer: this.renderer,
        rig: this.rig,
        stories: this.stories,
        figures: this.figures,
        parts: this.parts,
        reduced: this.reduced,
        rendererReady: this.rendererReady,
        activate: this.activate,
      }),
      () => this.phase.stopped,
      progress => {
        this.journey.update(s => ({ ...s, loadProgress: progress }));
      },
    );
    if (!finished) return false;

    // The precompile pass runs with every weather field visible, so every field
    // compiles. Cull the fields before the first frame, or the reveal draws all
    // fifteen and then drops to the ones in view on the next tick.
    this.weather.update(this.camera);
    this.applySkyFrame();
    this.rig.update(1, true, 0, 0);
    this.updateLayers();
    // Draw the first frame behind the loading screen. Pipeline and buffer setup
    // happens here, so the reveal shows a finished frame instead of a stall.
    this.renderer.render(this.scene, this.camera);
    this.journey.update(s => ({ ...s, ready: true, loadProgress: 1, cameraSettled: true }));
    return this.phase.markLive();
  }

  /**
   * Applies the stage size that the shell measured. The shell owns the drawing
   * buffer and the only viewport observer, so this command is the one source of
   * the box for the camera, the figure controls, and the story cards.
   */
  resize(width: number, height: number): void {
    this.rig.resize(width, height);
    this.weather.resize(width, height);
    this.finale.resize(width, height);
    this.figures.resize(width, height);
    this.stories.resize(this.rig.portrait, this.rig.phone);
    this.applySkyFrame();
    this.settle.reset();
  }

  /** The sky takes its own place on a phone frame; any other frame leaves it at rest. */
  private applySkyFrame(): void {
    this.parts.paper?.sky.setPhone(this.rig.phone);
  }

  private scrollBy(units: number, limit = STEP_LIMIT): void {
    if (!Number.isFinite(units)) return;
    const limited = Math.max(-limit, Math.min(limit, units));
    if (!this.motion.scroll(limited)) return;
    this.settle.reset();
    if (needsMotionStart(get(this.journey))) {
      this.journey.update(s => ({ ...s, moving: true, cameraSettled: false }));
    }
  }

  private updateLayers(): void {
    this.stories.update(this.motion.distance);
    // A figure answers at any time, also while the route still moves: a tap or
    // a hover must not wait for the van to stop. Only a story dialog closes it.
    this.figures.update(this.phase.live && !this.overlay.open);
  }

  // Stage calls this task every frame, before it renders the scene.
  tick = (delta: number): void => {
    if (this.phase.stopped) return;
    const step = clampDelta(delta);
    this.time += step;
    if (this.phase.live) {
      // One read of the store per frame, so the frame never keeps a second copy.
      const state = get(this.journey);
      this.input.update(step);
      const arrived = this.motion.step(step);
      const liveStop = stopIndexAt(this.motion.distance);

      if (arrived) {
        this.settle.reset();
        this.journey.update(s => ({ ...s, stop: liveStop, moving: false }));
      } else if (liveStop !== state.stop) {
        this.journey.update(s => ({ ...s, stop: liveStop }));
      }

      this.rig.update(step, false, this.motion.distance, this.motion.speed);
      this.weather.update(this.camera);

      const settledNow = this.settle.update(step, this.rig.distanceToTarget(), this.motion.moving, state.cameraSettled);
      if (settledNow) this.journey.update(s => ({ ...s, cameraSettled: true }));

      const departure = this.finale.update(step, this.motion, state.cameraSettled || settledNow, this.rig.portrait);
      if (this.parts.paper) {
        this.parts.paper.ladybirds.update(this.time, this.reduced, this.motion.distance);
        this.parts.paper.portraits.load(this.motion.distance);
        this.partFrames.update(
          this.parts.paper.scene.animated,
          this.time,
          step,
          this.reduced,
          this.motion.distance,
          this.motion.speed,
          departure,
        );
      }
      this.parts.fleet?.update(this.motion.distance, step, this.time, this.reduced, departure);
      this.updateLayers();
    }
  };

  /** Stops the world and releases every resource. A second call does nothing. */
  stop(): void {
    if (!this.phase.stop()) return;
    this.input.unbind();
    this.stories.destroy();
    this.figures.destroy();
    this.weather.destroy();
    this.parts.fleet?.destroy();
    this.finale.destroy();
    // The sweep releases what its builders own. The shared paper resources go
    // back to `PaperAssets`, their one owner, so nothing is released twice.
    this.parts.paper?.ladybirds.destroy();
    disposeSceneResources(this.scene, resource => this.assets.owns(resource));
    for (const season of this.parts.paper?.birds ?? []) season.destroy();
    this.assets.dispose();
  }
}
