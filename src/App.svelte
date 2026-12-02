<script lang="ts">
  import { onDestroy, type Component } from 'svelte';
  import Stage from './lib/world/Stage.svelte';
  import { createJourneyState } from './lib/world/journey-state';
  import { OverlayState } from './lib/world/year/overlay-state';
  import { language, copy, setLanguage } from './lib/content/i18n';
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

  $effect(() => {
    document.documentElement.lang = $language;
    document.title = $copy.title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', $copy.description);
  });
</script>

<main
  class="experience"
  class:is-ready={$journey.ready}
  data-motion={$journey.moving ? 'moving' : 'stopped'}
  data-stop={$journey.stop}
  data-settled={$journey.cameraSettled}
  data-discoveries={$journey.discoveries}
  aria-label={$copy.scene}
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
      <div class="language-switch" role="group" aria-label={$copy.language}>
        <button
          type="button"
          lang="en"
          aria-label="English"
          aria-pressed={$language === 'en'}
          onclick={() => setLanguage('en')}
        >
          EN
        </button>
        <span aria-hidden="true">/</span>
        <button
          type="button"
          lang="ru"
          aria-label="Русский"
          aria-pressed={$language === 'ru'}
          onclick={() => setLanguage('ru')}
        >
          RU
        </button>
      </div>
    </div>
  </header>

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
      <p>{$copy.loading}</p>
    </div>
  {/if}
  {#if error}
    <div class="error-state" role="alert">
      <p>{$copy[error]}</p>
      <button type="button" onclick={() => window.location.reload()}>{$copy.retry}</button>
    </div>
  {/if}
</main>

{#if StoryModal}
  <StoryModal />
{/if}
<ObjectFact />
