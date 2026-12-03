<script lang="ts">
  import { onDestroy, onMount } from 'svelte';
  import type { JourneyStore } from './journey-state';
  import type { OverlayState } from './year/overlay-state';
  import { createStageRuntime, type StageRuntime } from './year/stage-runtime';

  let {
    layer,
    journey,
    overlay,
    onerror,
  }: {
    layer: HTMLDivElement;
    journey: JourneyStore;
    overlay: OverlayState;
    onerror: (kind: 'loadError' | 'webglError') => void;
  } = $props();

  let host: HTMLDivElement;
  let runtime: StageRuntime | null = null;

  export function skipToFinale(): boolean {
    return runtime?.skipToFinale() ?? false;
  }

  onMount(() => {
    runtime = createStageRuntime({ host, layer, journey, overlay, onerror });
  });

  onDestroy(() => runtime?.destroy());
</script>

<div class="world-stage" bind:this={host}></div>
