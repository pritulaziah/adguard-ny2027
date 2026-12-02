<script lang="ts">
  import { onDestroy, onMount, type Component } from 'svelte';
  import Stage from './lib/world/Stage.svelte';
  import { createJourneyState } from './lib/world/journey-state';
  import { OverlayState } from './lib/world/year/overlay-state';
  import { copy } from './lib/content/i18n';
  import { openStoryId } from './lib/content/story-modal';
  import ObjectFact from './lib/ui/ObjectFact.svelte';
  import JourneyControls from './lib/ui/JourneyControls.svelte';

  const journey = createJourneyState();
  // The shell owns the overlay state: the stage runtime pauses the frame loop
  // for it, and the shell disposes it.
  const overlay = new OverlayState();
  onDestroy(() => overlay.destroy());
  let contentLayer = $state<HTMLDivElement>();
  let error = $state<'loadError' | 'webglError' | ''>('');

  // The story dialogs are long and rarely opened; load them on first use so
  // the ride starts with a smaller main bundle.
  let StoryModal = $state<Component | null>(null);
  $effect(() => {
    if (!$openStoryId || StoryModal) return;
    void import('./lib/ui/StoryModal.svelte').then(module => {
      StoryModal = module.default;
    });
  });

  onMount(() => {
    document.title = copy.title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', copy.description);
  });
</script>

<main
  class="experience"
  class:is-ready={$journey.ready}
  data-motion={$journey.moving ? 'moving' : 'stopped'}
  data-stop={$journey.stop}
  data-settled={$journey.cameraSettled}
  data-discoveries={$journey.discoveries}
  aria-label={copy.scene}
>
  <div bind:this={contentLayer} class="world-content"></div>
  <Stage
    {journey}
    {overlay}
    layer={contentLayer as HTMLDivElement}
    onerror={kind => {
      error = kind;
    }}
  />

  <header class="masthead">
    <div class="masthead-actions">
      <JourneyControls ready={$journey.ready && !error} />
    </div>
  </header>

  {#if !$journey.ready && !error}
    <div class="loading-state" role="status">
      <span class="loading-paper">✦</span>
      <span class="loading-track"><i></i></span>
      <p>{copy.loading}</p>
    </div>
  {/if}
  {#if error}
    <div class="error-state" role="alert">
      <p>{copy[error]}</p>
      <button type="button" onclick={() => window.location.reload()}>{copy.retry}</button>
    </div>
  {/if}
</main>

{#if StoryModal}
  <StoryModal />
{/if}
<ObjectFact />
