import { NoToneMapping, PerspectiveCamera, Scene, SRGBColorSpace } from 'three';
import { WebGPUBackend, WebGPURenderer } from 'three/webgpu';
import { YearWorld } from '../YearWorld';
import type { JourneyStore } from '../journey-state';
import { BASE_FOV } from './camera/camera';
import { clampDelta } from './frame-delta';
import type { OverlayState } from './overlay-state';
import { StageViewport } from './stage-viewport';

export interface StageRuntimeOptions {
  /** The stage element that holds the canvas. */
  host: HTMLDivElement;
  /** The DOM layer that receives the CSS3D story cards and sparks. */
  layer: HTMLDivElement;
  journey: JourneyStore;
  /** Owned by the shell, which also pauses the frame loop for it. */
  overlay: OverlayState;
  onerror: (kind: 'loadError' | 'webglError') => void;
}

export interface StageRuntime {
  /** Fast-forwards the route to the New Year finale. */
  skipToFinale(): boolean;
  /** Stops the frame loop and releases the renderer and the world. */
  destroy(): void;
}

/**
 * Wires the renderer, the canvas, the frame loop, and the world. `Stage.svelte`
 * only mounts and destroys this runtime, so one module owns the whole runtime
 * lifecycle.
 */
export function createStageRuntime({ host, layer, journey, overlay, onerror }: StageRuntimeOptions): StageRuntime {
  const params = new URLSearchParams(window.location.search);
  const canvas = document.createElement('canvas');
  canvas.style.display = 'block';
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  host.append(canvas);

  const scene = new Scene();
  const camera = new PerspectiveCamera(BASE_FOV, 1, 0.1, 100);
  const renderer = new WebGPURenderer({
    canvas,
    antialias: true,
    alpha: false,
    // `?webgl` checks the WebGL2 fallback without a WebGPU-capable browser.
    forceWebGL: params.has('webgl'),
  });
  renderer.toneMapping = NoToneMapping;
  renderer.outputColorSpace = SRGBColorSpace;

  // A development build exposes the live renderer, so the console can read
  // `renderer.info.render.calls` for the draw-call budget. The build drops
  // this line together with the `DEV` constant.
  if (import.meta.env.DEV) {
    (window as unknown as { renderer: WebGPURenderer }).renderer = renderer;
  }

  let world: YearWorld | null = null;
  let stopped = false;
  let last = performance.now();
  let loaded = false;
  let blocked = false;

  // The shell owns the viewport size. It measures the stage, sizes the drawing
  // buffer, and pushes the same numbers to the world, so the canvas and the
  // CSS3D layer always share one box.
  const viewport = new StageViewport({
    host,
    buffer: renderer,
    onResize: box => world?.resize(box.width, box.height),
  });

  const run = (): void => {
    if (stopped || blocked || document.hidden || !loaded) return;
    last = performance.now();
    renderer.setAnimationLoop(frame);
  };

  const halt = (): void => {
    renderer.setAnimationLoop(null);
  };

  const frame = (time: number): void => {
    const elapsed = time - last;
    last = time;
    world?.tick(clampDelta(elapsed / 1000));
    renderer.render(scene, camera);
    // The frame interval is the measured GPU cost. A ratio change resizes the
    // drawing buffer once, and only on the frame that reports it.
    viewport.sample(elapsed);
  };

  // A dialog pauses the loop, so the closed world costs nothing. The shell owns
  // both store subscriptions, and the world reads the same object.
  const syncBlocked = (): void => {
    if (overlay.open === blocked) return;
    blocked = overlay.open;
    if (blocked) halt();
    else run();
  };
  const unwatchOverlay = overlay.watch(syncBlocked);
  syncBlocked();

  // A hidden tab must not keep the GPU busy.
  const onVisibility = (): void => {
    if (document.hidden) halt();
    else run();
  };
  document.addEventListener('visibilitychange', onVisibility);

  void (async () => {
    // Issue the GPU work first. The adapter request is already in flight
    // while the world builds its geometry on the main thread.
    const init = renderer.init();
    let created: YearWorld | null = null;
    try {
      created = new YearWorld({
        renderer,
        scene,
        camera,
        layer,
        journey,
        overlay,
        onerror: () => onerror('loadError'),
      });
      world = created;
      // The viewport measured the stage before the world existed, so the world
      // takes the last measured box before it builds its camera.
      const size = viewport.size;
      if (size) created.resize(size.width, size.height);
      // Render only after the world is fully built and its shaders are ready.
      // Drawing during the build would compile every pipeline on a half-built
      // scene and stall the loading screen.
      void created.start().then(live => {
        if (!live || stopped) return;
        loaded = true;
        run();
      });
      await init;
      if (stopped) return;
      const isWebGPU = renderer.backend instanceof WebGPUBackend;
      document.documentElement.dataset.renderer = isWebGPU ? 'webgpu' : 'webgl';
      // The three.js inspector is a WebGPU tool. Keep it in dev only.
      if (import.meta.env.DEV && isWebGPU && params.has('stats')) {
        try {
          const { Inspector } = await import('three/addons/inspector/Inspector.js');
          if (stopped) return;
          // Keep the inspector away from the journey controls at the top right.
          const inspector = new Inspector();
          inspector.setHorizontalAlign('right').setVerticalAlign('bottom');
          renderer.inspector = inspector;
          // The renderer parent is the scene layer. Move the inspector to
          // the body, so it stays above the whole interface.
          document.body.append(inspector.domElement);
        } catch (cause) {
          console.warn('The three.js inspector could not load.', cause);
        }
      }
    } catch (cause) {
      console.error(cause);
      halt();
      // A teardown sets `stopped`; an error state belongs only to a live page.
      if (!stopped) {
        created?.stop();
        world = null;
        onerror('webglError');
      }
    }
  })();

  return {
    skipToFinale(): boolean {
      return world?.skipToFinale() ?? false;
    },
    destroy(): void {
      stopped = true;
      halt();
      unwatchOverlay();
      document.removeEventListener('visibilitychange', onVisibility);
      viewport.disconnect();
      world?.stop();
      world = null;
      renderer.dispose();
      canvas.remove();
    },
  };
}
