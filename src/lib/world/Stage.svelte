<script lang="ts">
  import { onDestroy, onMount } from 'svelte';
  import { get } from 'svelte/store';
  import { NoToneMapping, PerspectiveCamera, Scene, SRGBColorSpace } from 'three';
  import { WebGPUBackend, WebGPURenderer } from 'three/webgpu';
  import { YearWorld } from './YearWorld';
  import type { JourneyStore } from './journey-state';
  import { openStoryId } from '../content/story-modal';
  import { controlsHelpOpen } from '../content/controls-help';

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
    const camera = new PerspectiveCamera(55, 1, 0.1, 100);
    const renderer = new WebGPURenderer({
      canvas,
      antialias: true,
      alpha: false,
      // `?webgl` checks the WebGL2 fallback without a WebGPU-capable browser.
      forceWebGL: params.has('webgl'),
    });
    renderer.toneMapping = NoToneMapping;
    renderer.outputColorSpace = SRGBColorSpace;

    let world: YearWorld | null = null;
    let stopped = false;
    let last = performance.now();
    let loaded = false;
    let blocked = false;

    const size = (): void => {
      const width = host.clientWidth;
      const height = host.clientHeight;
      if (!width || !height) return;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6));
      renderer.setSize(width, height, false);
    };
    const observer = new ResizeObserver(size);
    observer.observe(host);
    size();

    const start = (): void => {
      if (stopped || blocked || document.hidden || !loaded) return;
      last = performance.now();
      renderer.setAnimationLoop(frame);
    };

    const stop = (): void => {
      renderer.setAnimationLoop(null);
    };

    const frame = (time: number): void => {
      const delta = Math.min((time - last) / 1000, 0.05);
      last = time;
      world?.tick(delta);
      renderer.render(scene, camera);
    };

    // A dialog pauses the loop, so the closed world costs nothing.
    const syncBlocked = (): void => {
      const next = !!get(openStoryId) || !!get(controlsHelpOpen);
      if (next === blocked) return;
      blocked = next;
      if (blocked) stop();
      else start();
    };
    const unsubscribeStory = openStoryId.subscribe(syncBlocked);
    const unsubscribeHelp = controlsHelpOpen.subscribe(syncBlocked);

    // A hidden tab must not keep the GPU busy.
    const onVisibility = (): void => {
      if (document.hidden) stop();
      else start();
    };
    document.addEventListener('visibilitychange', onVisibility);

    void (async () => {
      // Issue the GPU work first. The adapter request is already in flight
      // while the world builds its geometry on the main thread.
      const init = renderer.init();
      let created: YearWorld | null = null;
      try {
        created = new YearWorld({ renderer, scene, camera, layer, journey, onerror: () => onerror('loadError') });
        world = created;
        // Render only after the world is fully built and its shaders are ready.
        // Drawing during the build would compile every pipeline on a half-built
        // scene and stall the loading screen.
        void created.loaded.then(() => {
          if (stopped || world !== created) return;
          loaded = true;
          start();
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
        renderer.setAnimationLoop(null);
        // A teardown clears `world`; then the world is already destroyed and no
        // error state belongs to a page that is gone.
        if (world === created) {
          created?.destroy();
          world = null;
          onerror('webglError');
        }
      }
    })();

    cleanup = (): void => {
      stopped = true;
      renderer.setAnimationLoop(null);
      unsubscribeStory();
      unsubscribeHelp();
      document.removeEventListener('visibilitychange', onVisibility);
      observer.disconnect();
      world?.destroy();
      world = null;
      renderer.dispose();
      canvas.remove();
    };
  });

  onDestroy(() => cleanup?.());
</script>

<div class="world-stage" bind:this={host}></div>
