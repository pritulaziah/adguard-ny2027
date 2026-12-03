<script lang="ts">
  import { onDestroy, onMount, type Component } from 'svelte';
  import Stage from './lib/world/Stage.svelte';
  import { createJourneyState } from './lib/world/journey-state';
  import { STOP_COUNT } from './lib/world/route/route';
  import { OverlayState } from './lib/world/year/overlay-state';
  import { copy } from './lib/content/i18n';
  import { openStoryId } from './lib/content/story-modal';
  import ObjectFact from './lib/ui/ObjectFact.svelte';

  const journey = createJourneyState();
  // The shell owns the overlay state: the stage runtime pauses the frame loop
  // for it, and the shell disposes it.
  const overlay = new OverlayState();
  onDestroy(() => overlay.destroy());
  let contentLayer = $state<HTMLDivElement>();
  let stage = $state<Stage>();
  let skippedToFinale = $state(false);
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
    bind:this={stage}
    {journey}
    {overlay}
    layer={contentLayer as HTMLDivElement}
    onerror={kind => {
      error = kind;
    }}
  />

  {#if $journey.ready && !error && !$openStoryId && !skippedToFinale && $journey.stop < STOP_COUNT}
    <button
      type="button"
      class="gift-shortcut"
      aria-label={copy.station}
      onclick={() => {
        if (stage?.skipToFinale()) skippedToFinale = true;
      }}
    >
      <svg viewBox="0 0 68 74" fill="none" aria-hidden="true">
        <ellipse cx="34" cy="69" rx="25" ry="3.5" fill="#7c8789" fill-opacity="0.35" />
        <path d="M33 21 C24 14 14 7 15 16 C16 22 25 23 33 22 Z" fill="#f2dfad" />
        <path d="M33 22 C24 23 16 21 15 16 C19 19 26 20 33 20.5 Z" fill="#cfb67d" />
        <path d="M35 21 C44 13 54 6 53 15.5 C52 21.5 43 23 35 22 Z" fill="#f2dfad" />
        <path d="M35 22 C44 23 52 21 53 15.5 C49 18.5 42 20 35 20.5 Z" fill="#cfb67d" />
        <path d="M32 22 L20 33 L24 34 L25 38 L33 24 Z" fill="#e6cf95" />
        <path d="M36 22 L48 32 L44 33.5 L43 37.5 L35 24 Z" fill="#e6cf95" />
        <path
          d="M12 31 L56 31.5 L55 64 C55 66 53.5 67.5 51.5 67.5 L16.5 67 C14.5 67 13 65.5 13 63.5 Z"
          fill="#b65f59"
        />
        <path
          d="M13 61 L55 61.5 L55 64.5 C55 66.2 53.5 67.5 51.5 67.5 L16.5 67 C14.5 67 13 65.5 13 63.5 Z"
          fill="#984c48"
        />
        <circle cx="20.5" cy="44" r="2.4" fill="#d6897f" />
        <circle cx="22.5" cy="56" r="2.4" fill="#d6897f" />
        <circle cx="47.5" cy="45" r="2.4" fill="#d6897f" />
        <circle cx="46" cy="56.5" r="2.4" fill="#d6897f" />
        <rect x="11" y="32" width="46" height="4" rx="1" fill="#8f4340" />
        <path
          d="M9 22.5 C9 21 10.5 20 12 20 L56 20.5 C57.5 20.5 59 21.8 58.8 23.3 L58 31.5 C58 32.5 57 33.2 56 33.2 L12 32.8 C10.8 32.8 10 32 9.8 30.8 Z"
          fill="#ca726a"
        />
        <path d="M29.5 20 L38.5 20 L39 67.3 L29 67.2 Z" fill="#f2dfad" />
        <path d="M12.5 46 L55.5 46.5 L55.3 53 L12.7 52.5 Z" fill="#f2dfad" />
        <path d="M29.5 32.5 L38.5 32.5 L38.5 35.2 L29.5 35.2 Z" fill="#d5be87" />
        <rect x="30" y="16.5" width="8" height="7" rx="2.5" fill="#f7e8be" />
      </svg>
    </button>
  {/if}

  {#if !$journey.ready && !error}
    <div class="loading-state" role="status">
      <svg class="loading-shield" viewBox="0 0 24 24" fill="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M12 2C8.35297 2 4.96477 3.07756 2.15388 4.92308C1.96106 8.28014 2.72197 11.7532 4.5455 14.9116C6.36527 18.0636 8.98548 20.4557 11.9814 21.9677L12 22L12.0186 21.9678C15.0146 20.4557 17.6348 18.0636 19.4546 14.9116C21.2781 11.7532 22.039 8.28015 21.8462 4.92308C19.0353 3.07756 15.6471 2 12 2Z"
          fill-rule="evenodd"
          clip-rule="evenodd"
          fill="url(#loadingShield)"
        />
        <path
          d="M15.1074 9.25349C15.4094 9.59068 15.4085 10.1364 15.1055 10.4725L12.7926 13.0375C12.0002 14 11.5002 14 10.6762 13.0375L9.22781 11.4313C8.92479 11.0952 8.92396 10.5495 9.22597 10.2123C9.52797 9.8751 10.0185 9.87418 10.3215 10.2102L11.7344 11.7771L14.0119 9.25144C14.3149 8.91539 14.8054 8.91631 15.1074 9.25349Z"
          fill-rule="evenodd"
          clip-rule="evenodd"
          fill="white"
        />
        <defs>
          <linearGradient id="loadingShield" x1="12" y1="2" x2="12" y2="22" gradientUnits="userSpaceOnUse">
            <stop stop-color="#67B279" />
            <stop offset="1" stop-color="#589968" />
          </linearGradient>
        </defs>
      </svg>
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
