<script lang="ts">
  import { onDestroy, type Component } from 'svelte';
  import Stage from './lib/world/Stage.svelte';
  import { BootLoader } from './boot-loader';
  import { createJourneyState } from './lib/world/journey-state';
  import { OverlayState } from './lib/world/year/overlay-state';
  import { copy } from './lib/content/i18n';
  import { openStoryId } from './lib/content/story-modal';

  const journey = createJourneyState();
  // The shell owns the overlay state: the stage runtime pauses the frame loop
  // for it, and the shell disposes it.
  const overlay = new OverlayState();
  onDestroy(() => overlay.destroy());
  let contentLayer = $state<HTMLDivElement>();
  let error = $state<'loadError' | 'webglError' | ''>('');

  // The loader is markup in index.html, painted before this script. The app
  // only reports its progress and takes it away.
  const boot = BootLoader.find();
  $effect(() => boot?.update($journey.loadProgress));
  $effect(() => {
    if ($journey.ready || error) boot?.hide();
  });

  // The story dialogs are long and rarely opened; load them on first use so
  // the ride starts with a smaller main bundle.
  let StoryModal = $state<Component | null>(null);
  $effect(() => {
    if (!$openStoryId || StoryModal) return;
    void import('./lib/ui/StoryModal.svelte').then(module => {
      StoryModal = module.default;
    });
  });
</script>

<main
  class="experience"
  class:is-ready={$journey.ready}
  data-motion={$journey.moving ? 'moving' : 'stopped'}
  data-stop={$journey.stop}
  data-settled={$journey.cameraSettled}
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
