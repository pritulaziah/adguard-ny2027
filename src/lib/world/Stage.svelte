<script lang="ts">
  import { onDestroy, onMount } from 'svelte';
  import { NoToneMapping, PerspectiveCamera, Scene, SRGBColorSpace } from 'three';
  import { WebGPUBackend, WebGPURenderer } from 'three/webgpu';
  import { YearWorld } from './YearWorld';
  import type { JourneyStore } from './journey-state';
  import { BASE_FOV } from './year/camera/camera';
  import { clampDelta } from './year/frame-delta';
  import { OverlayState } from './year/overlay-state';
  import { PixelRatioGovernor } from './year/pixel-ratio-governor';

  let {
    layer,
    journey,
    onerror,
  }: {
    layer: HTMLDivElement;
    journey: JourneyStore;
    onerror: (kind: 'loadError' | 'webglError') => void;
  } = $props();

  let host: HTMLDivElement;
  let cleanup: (() => void) | null = null;

  onMount(() => {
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
    let stageWidth = 0;
    let stageHeight = 0;

    // The drawing buffer scale starts at the measured cap and drops one step
    // only after a run of slow frames. This is the largest saving on a weak GPU.
    const governor = new PixelRatioGovernor(window.devicePixelRatio);

    const syncSize = (): void => {
      const width = host.clientWidth;
      const height = host.clientHeight;
      if (!width || !height) return;
      stageWidth = width;
      stageHeight = height;
      // A window that moved to another screen keeps its quality step.
      governor.setDeviceRatio(window.devicePixelRatio);
      renderer.setPixelRatio(governor.current);
      renderer.setSize(width, height, false);
      world?.resize(width, height);
    };
    const observer = new ResizeObserver(syncSize);
    observer.observe(host);
    syncSize();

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
      const delta = clampDelta(elapsed / 1000);
      last = time;
      world?.tick(delta);
      renderer.render(scene, camera);
      // The frame interval is the measured GPU cost. A ratio change resizes the
      // drawing buffer once, and only on the frame that reports it.
      const ratio = governor.sample(elapsed);
      if (ratio === null || !stageWidth || !stageHeight) return;
      renderer.setPixelRatio(ratio);
      renderer.setSize(stageWidth, stageHeight, false);
    };

    // A dialog pauses the loop, so the closed world costs nothing. The overlay
    // state owns both store subscriptions, and the world reads the same object.
    const overlay = new OverlayState();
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
        // The observer measured the stage before the world existed, so the world
        // takes the last measured box before it builds its camera.
        if (stageWidth && stageHeight) created.resize(stageWidth, stageHeight);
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
            // Keep the inspector away from the language switch at the top right.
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

    cleanup = (): void => {
      stopped = true;
      halt();
      unwatchOverlay();
      document.removeEventListener('visibilitychange', onVisibility);
      observer.disconnect();
      world?.stop();
      world = null;
      overlay.destroy();
      renderer.dispose();
      canvas.remove();
    };
  });

  onDestroy(() => cleanup?.());
</script>

<div class="world-stage" bind:this={host}></div>
