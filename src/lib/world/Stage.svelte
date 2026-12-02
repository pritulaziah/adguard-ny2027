<script lang="ts">
  import { onDestroy, onMount } from 'svelte';
  import type { JourneyStore } from './journey-state';
  import { createStageRuntime, type StageRuntime } from './year/stage-runtime';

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
  let runtime: StageRuntime | null = null;

  onMount(() => {
    runtime = createStageRuntime({ host, layer, journey, onerror });
  });

  onDestroy(() => runtime?.destroy());
</script>

<div class="world-stage" bind:this={host}></div>
