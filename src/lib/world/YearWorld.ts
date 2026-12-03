import * as THREE from 'three';
import type { WebGPURenderer } from 'three/webgpu';
import { get } from 'svelte/store';
import type { Interaction } from '../content/i18n';
import { objectFact } from '../content/object-fact';
import { needsMotionStart, type JourneyStore } from './journey-state';
import { PaperAssets } from './paper/paper-assets';
import { seeded } from './random';
import { createPaperScenery, type PaperScenery } from './scenery';
import { createFloor } from './scenery/ground/floor';
import { createSkyWall } from './scenery/sky/sky-wall';
import { SeasonalFleet } from './vehicles';
import { JOURNEY_END, JourneyMotion, STOP_COUNT, stopIndexAt } from './route/route';
import { runBuildSteps } from './year/build-steps';
import { clampDelta } from './year/frame-delta';
import { CameraRig } from './year/camera/camera';
import { CameraSettle } from './year/camera/camera-settle';
import { CssLayer } from './year/css-layer';
import { Discoveries } from './year/discoveries';
import { FinaleStage } from './year/finale/finale-stage';
import { WorldInput, STEP_LIMIT } from './year/input';
import { OverlayState } from './year/overlay-state';
import { precompileRoute } from './year/precompile';
import { SparkLayer } from './year/sparks';
import { StoryLayer } from './year/story/stories';
import { WeatherLayer } from './year/weather';
import { disposeSceneResources } from './year/dispose-scene';
import { PartFrames } from './year/part-frames';
import { WorldPhase } from './year/world-phase';

/** Build-time seed of the weather particles, so a screenshot compares across loads. */
const WEATHER_SEED = 20261129;

export interface WorldHost {
  renderer: WebGPURenderer;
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
  private css: CssLayer;
  private journey: JourneyStore;
  private onerror: () => void;
  /** The one owner of every shared paper resource of this world. */
  private readonly assets = new PaperAssets();
  private paper: PaperScenery | null = null;
  private fleet: SeasonalFleet | null = null;
  private readonly weather: WeatherLayer;
  /** The shell owns the subscriptions; the world only reads the state. */
  private readonly overlay: OverlayState;
  private readonly settle = new CameraSettle();
  private readonly discoveries = new Discoveries();
  private readonly finale: FinaleStage;
  private rig: CameraRig;
  private stories: StoryLayer;
  private sparks: SparkLayer;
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
    this.journey = host.journey;
    this.overlay = host.overlay;
    this.onerror = host.onerror;
    this.css = new CssLayer(host.layer);
    this.rig = new CameraRig(host.camera, this.reduced);
    this.scene.background = this.rig.background;
    this.stories = new StoryLayer(host.layer);
    this.sparks = new SparkLayer(this.css.scene, host.camera);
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
    return this.phase.live && !this.motion.rushingToFinale && !this.motion.committedToFinale && !this.overlay.open;
  }

  private async load(): Promise<boolean> {
    // Fonts and world geometry load side by side.
    const fonts = document.fonts.ready;

    // A stop can run during any await, and `runBuildSteps` then stops the
    // sequence before the next step allocates a layer or a buffer.
    const finished = await runBuildSteps(
      [
        () => {
          this.paper = createPaperScenery(this.assets, this.rig.cameraX);
        },
        () => {
          if (this.paper) this.scene.add(this.paper.scene.group);
        },
        () => {
          this.fleet = new SeasonalFleet(this.assets, this.scene);
          this.fleet.update(0, 1 / 60, 0, this.reduced);
        },
        () => this.stories.create(),
        () => {
          const paper = this.paper;
          if (!paper) return;
          this.sparks.create(paper.anchors, (key: Interaction) => {
            this.journey.update(s => ({ ...s, discoveries: this.discoveries.add(key) }));
            for (const part of paper.scene.animated) {
              if (part.key === key) part.startedAt = this.time;
            }
            this.sparks.toggle(key);
          });
        },
        () => this.renderer.init(),
        () => fonts.then(() => undefined),
        () => precompileRoute(this.renderer, this.scene, this.camera),
      ],
      () => this.phase.stopped,
    );
    if (!finished) return false;

    this.rig.update(1, true, 0, 0);
    this.updateLayers();
    this.css.render(this.camera, true);
    // Draw the first frame behind the loading screen. Pipeline and buffer setup
    // happens here, so the reveal shows a finished frame instead of a stall.
    this.renderer.render(this.scene, this.camera);
    this.journey.update(s => ({ ...s, ready: true, cameraSettled: true }));
    return this.phase.markLive();
  }

  /**
   * Applies the stage size that the shell measured. The shell owns the drawing
   * buffer and the only viewport observer, so this command is the one source of
   * the box for the camera, the CSS3D layer, the sparks, and the story cards.
   */
  resize(width: number, height: number): void {
    this.rig.resize(width, height);
    this.weather.resize(width, height);
    this.finale.resize(width, height);
    this.css.resize(width, height);
    this.sparks.resize(width, height);
    this.stories.resize(this.rig.portrait);
    this.settle.reset();
  }

  private scrollBy(units: number, limit = STEP_LIMIT): void {
    if (!Number.isFinite(units)) return;
    const limited = Math.max(-limit, Math.min(limit, units));
    if (!this.motion.scroll(limited)) return;
    this.sparks.closeFact();
    this.settle.reset();
    if (needsMotionStart(get(this.journey))) {
      this.journey.update(s => ({ ...s, moving: true, cameraSettled: false }));
    }
  }

  /** Fast-forwards the route to the New Year finale and locks manual scroll. */
  skipToFinale(): boolean {
    if (!this.canScroll()) return false;
    this.paper?.portraits.load(JOURNEY_END);
    this.sparks.closeFact();
    this.settle.reset();
    if (this.reduced) {
      this.motion.seek(JOURNEY_END);
      this.journey.update(s => ({ ...s, stop: STOP_COUNT, moving: false, cameraSettled: false }));
      return true;
    }
    if (!this.motion.rushToFinale()) return false;
    this.journey.update(s => ({ ...s, moving: true, cameraSettled: false }));
    return true;
  }

  private updateLayers(): boolean {
    this.stories.update(this.motion.distance);
    return this.sparks.update(this.motion.distance, this.rig.portrait);
  }

  // Stage calls this task every frame, before it renders the scene.
  tick = (delta: number): void => {
    if (this.phase.stopped) return;
    if (this.overlay.story) return;
    const step = clampDelta(delta);
    this.time += step;
    let layersChanged = false;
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

      this.rig.update(step, false, this.motion.distance, this.motion.speed, this.motion.rushingToFinale);
      this.weather.update(this.camera);

      const settledNow = this.settle.update(step, this.rig.distanceToTarget(), this.motion.moving, state.cameraSettled);
      if (settledNow) this.journey.update(s => ({ ...s, cameraSettled: true }));

      const departureOffset = this.finale.update(
        step,
        this.motion,
        state.cameraSettled || settledNow,
        this.rig.portrait,
      );
      if (this.paper) {
        // The finale portraits start once the route comes near them, so the
        // first frame never holds the pictures of the end of the route.
        this.paper.portraits.load(this.motion.distance);
        // The sky birds leave the frame with the van, so the offset reaches them too.
        this.partFrames.update(
          this.paper.scene.animated,
          this.time,
          step,
          this.reduced,
          this.motion.distance,
          this.motion.speed,
          departureOffset,
        );
      }
      this.fleet?.update(this.motion.distance, step, this.time, this.reduced, departureOffset);
      layersChanged = this.updateLayers();
    }
    // The CSS layer only changes with the camera or a spark, so a still frame
    // leaves the DOM transforms alone.
    this.css.render(this.camera, layersChanged);
  };

  /** Stops the world and releases every resource. A second call does nothing. */
  stop(): void {
    if (!this.phase.stop()) return;
    objectFact.set(null);
    this.input.unbind();
    this.stories.destroy();
    this.sparks.destroy();
    this.css.destroy();
    this.weather.destroy();
    this.fleet?.destroy();
    this.finale.destroy();
    // The sweep releases what its builders own. The shared paper resources go
    // back to `PaperAssets`, their one owner, so nothing is released twice.
    disposeSceneResources(this.scene, resource => this.assets.owns(resource));
    for (const season of this.paper?.birds ?? []) season.destroy();
    this.assets.dispose();
  }
}
