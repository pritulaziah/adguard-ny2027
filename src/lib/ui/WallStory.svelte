<script lang="ts">
  import { articles } from '../content/articles';
  import { copy } from '../content/i18n';
  import { STOP_COUNT } from '../world/route/route';
  import { openStory, storyChrome } from '../content/story-modal';

  let { index }: { index: number } = $props();
  let isFinal = $derived(index === STOP_COUNT);
  let article = $derived(index > 0 && index < STOP_COUNT ? articles[index - 1] : null);
</script>

<article class="wall-story" class:welcome={index === 0 || isFinal} aria-label={article?.station ?? copy.station}>
  {#if article}
    <h1>{article.title}</h1>
    <p class="wall-summary">{article.summary}</p>
    <p class="wall-note">{article.facts.join(' · ')}</p>
    <button class="story-open" type="button" onclick={() => openStory(article.id)}>
      {storyChrome.open} <span aria-hidden="true">↗</span>
    </button>
  {:else}
    <h1>{isFinal ? copy.finalTitle : copy.welcomeTitle}</h1>
    <p class="wall-summary">{isFinal ? copy.finalSummary : copy.welcomeSummary}</p>
    <p class="wall-note">{isFinal ? copy.finalNote : copy.welcomeNote}</p>
  {/if}
</article>
