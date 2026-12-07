<script lang="ts">
  import { articles } from '../content/articles';
  import { closeStory, openStoryId, storyChrome, storyProducts } from '../content/story-modal';
  import { deepDives } from '../content/story-deep-dive';

  let dialog = $state<HTMLDialogElement>();
  let body = $state<HTMLDivElement>();

  let article = $derived($openStoryId ? articles.find(item => item.id === $openStoryId) : undefined);
  let story = $derived($openStoryId ? deepDives[$openStoryId] : undefined);
  let product = $derived($openStoryId ? storyProducts[$openStoryId] : '');

  $effect(() => {
    if (!dialog) return;
    if ($openStoryId && !dialog.open) {
      dialog.showModal();
      if (body) body.scrollTop = 0;
    } else if (!$openStoryId && dialog.open) dialog.close();
  });

  function backdrop(event: MouseEvent): void {
    if (event.target !== dialog || !dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom)
      closeStory();
  }
</script>

<!-- The native dialog owns focus, Escape, and background inertness. -->
<dialog
  bind:this={dialog}
  class="story-modal"
  aria-labelledby="story-title"
  aria-describedby="story-lead"
  onclose={closeStory}
  oncancel={closeStory}
  onclick={backdrop}
>
  {#if $openStoryId && article && story}
    <header class="story-toolbar">
      <button class="story-close" type="button" aria-label={storyChrome.close} onclick={closeStory}>
        <span aria-hidden="true">×</span>
      </button>
    </header>
    <div class="story-scroll" bind:this={body}>
      <article class="story-paper">
        <div class="story-intro">
          <p class="release-label">{product} <b>{article.stat}</b></p>
          <h2 id="story-title">{article.title}</h2>
          <p id="story-lead" class="story-lead">{story.lead}</p>
          <div class="story-timeline">
            <div><strong>{story.timeline.from}</strong><span>{story.timeline.fromLabel}</span></div>
            <span class="timeline-thread" aria-hidden="true"><i></i><i></i><i></i></span>
            <div><strong>{story.timeline.to}</strong><span>{story.timeline.toLabel}</span></div>
          </div>
        </div>
        {#if article.image}
          <figure class="story-cover">
            <div class="screenshot-mount">
              <img src={article.image} alt={article.imageAlt} decoding="async" />
            </div>
          </figure>
        {/if}
        {#each story.passages as passage}
          <section class="story-reading">
            <h3>{passage.heading}</h3>
            <p>{passage.body}</p>
          </section>
        {/each}
        {#if story.shots}
          {#each story.shots as shot}
            <figure>
              <figcaption>
                <span class="screen-label">{shot.label}</span>
                <h3>{shot.title}</h3>
              </figcaption>
              <div class="screenshot-mount"><img src={shot.image} alt={shot.alt} decoding="async" /></div>
            </figure>
          {/each}
        {/if}
        <div class="story-reading afterword"><p>{story.afterword}</p></div>
        <footer class="story-footer">
          <a class="full-story" href={article.link} target="_blank" rel="noreferrer">
            {storyChrome.read} <span aria-hidden="true">↗</span>
          </a>
        </footer>
      </article>
    </div>
  {/if}
</dialog>

<style>
  .story-modal {
    box-sizing: border-box;
    width: min(1040px, calc(100vw - 64px));
    max-width: none;
    max-height: min(960px, calc(100dvh - 64px));
    padding: 0;
    border: 1px solid #e0d3b7;
    border-radius: 5px 12px 7px 3px;
    overflow: hidden;
    color: #455c50;
    background: #f5efdf;
    box-shadow:
      0 20px 90px #192b384d,
      5px 7px 0 #d5c9ae;
    font-family: 'Golos Text', sans-serif;
  }
  .story-modal::backdrop {
    background: #25394494;
    backdrop-filter: blur(5px);
  }
  .story-toolbar {
    display: flex;
    justify-content: flex-end;
    align-items: center;
    min-height: 70px;
    padding: 9px 24px;
    background: #ede6d3;
    border-bottom: 1px solid #d6ceb7;
    gap: 16px;
  }
  .story-close {
    display: grid;
    place-items: center;
    width: 42px;
    height: 42px;
    padding: 0 0 3px;
    border: 1px solid #c4c6af;
    border-radius: 50%;
    background: #f8f3e5;
    color: #556d57;
    font-size: 30px;
    line-height: 1;
  }
  .story-close:hover {
    background: #e1e8d7;
  }
  .story-scroll {
    max-height: min(888px, calc(100dvh - 136px));
    overflow-y: auto;
    overscroll-behavior: contain;
    touch-action: pan-y pinch-zoom;
    scrollbar-color: #b2b89c transparent;
    scrollbar-width: thin;
  }
  .story-paper {
    padding: 40px 56px 38px;
    background-image: radial-gradient(#927a5410 0.65px, transparent 0.8px);
    background-size: 5px 5px;
  }
  .release-label {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    margin: 0 0 8px;
    font-size: 14px;
    font-weight: 500;
  }
  .release-label b {
    padding: 4px 9px;
    background: #dde6cf;
    color: #527356;
    border-radius: 3px;
    font-size: 13px;
  }
  h2 {
    margin: 0 0 14px;
    font-family: var(--font-hand);
    font-size: clamp(42px, 5.5vw, 68px);
    line-height: 1;
    font-weight: 600;
    color: #456b53;
  }
  .story-lead {
    max-width: 760px;
    margin: 0;
    font-size: 18px;
    line-height: 1.65;
    color: #60715f;
  }
  .story-timeline {
    display: flex;
    gap: 28px;
    align-items: center;
    margin: 28px 0 32px;
    padding: 18px 0;
    border-top: 1px solid #dcd3bc;
    border-bottom: 1px solid #dcd3bc;
  }
  .story-timeline > div {
    display: flex;
    flex-direction: column;
    gap: 5px;
  }
  .story-timeline strong {
    font-family: var(--font-hand);
    font-size: 37px;
    font-weight: 600;
    line-height: 1;
  }
  .story-timeline div > span {
    font-size: 12px;
    color: #798572;
  }
  .timeline-thread {
    flex: 1;
    display: flex;
    justify-content: space-between;
    height: 1px;
    background: #c4c9af;
  }
  .timeline-thread i {
    height: 5px;
    width: 5px;
    background: #c4c9af;
    border-radius: 50%;
    margin-top: -2px;
  }
  .story-reading h3 {
    margin: 0 0 12px;
    font-size: 22px;
    font-weight: 500;
    line-height: 1.4;
  }
  .story-reading {
    margin-top: 26px;
  }
  .story-reading p {
    margin: 0;
    max-width: 810px;
    font-size: 16px;
    line-height: 1.85;
    color: #667361;
  }
  figure {
    margin: 30px 0 0;
  }
  figcaption {
    margin-bottom: 14px;
  }
  .screen-label {
    font-size: 10px;
    letter-spacing: 2px;
    font-weight: 600;
    color: #8a9078;
  }
  figcaption h3 {
    margin: 5px 0 0;
    font-family: var(--font-hand);
    font-size: 32px;
    font-weight: 500;
  }
  .screenshot-mount {
    position: relative;
    padding: 10px;
    background: #fffdf6;
    border: 1px solid #e1dac9;
    box-shadow: 2px 4px 0 #746a4912;
  }
  .screenshot-mount::before,
  .screenshot-mount::after {
    content: '';
    position: absolute;
    width: 62px;
    height: 20px;
    background: #d5d5bda6;
    z-index: 1;
  }
  .screenshot-mount::before {
    left: -12px;
    top: 3px;
    transform: rotate(-35deg);
  }
  .screenshot-mount::after {
    right: -12px;
    top: 3px;
    transform: rotate(35deg);
  }
  img {
    display: block;
    width: 100%;
    height: auto;
    background: #fff;
  }
  .afterword {
    margin-top: 26px;
  }
  .story-footer {
    margin-top: 30px;
    padding-top: 23px;
    border-top: 1px solid #d8d0b9;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 24px;
  }
  .full-story {
    display: inline-flex;
    align-items: center;
    gap: 22px;
    padding: 14px 18px;
    background: #dfe7d2;
    border: 1px solid #c3cdb3;
    color: #45654c;
    text-decoration: none;
    font-size: 13px;
    line-height: 1.5;
  }
  .full-story:hover {
    background: #d1dfc1;
  }
  button:focus-visible,
  a:focus-visible {
    outline-color: #5d7b59;
  }
  @media (max-width: 650px), (max-height: 480px) {
    /* A small phone gives the whole screen to the story. The dialog fills the
       frame, and the scroll area takes the space under the toolbar. */
    .story-modal {
      inset: 0;
      width: 100%;
      height: 100dvh;
      max-height: none;
      margin: 0;
      border: 0;
      border-radius: 0;
      box-shadow: none;
    }
    .story-modal[open] {
      display: flex;
      flex-direction: column;
    }
    .story-toolbar {
      flex: none;
      min-height: 56px;
      padding: 7px 12px;
      gap: 8px;
    }
    .story-close {
      width: 40px;
      height: 40px;
    }
    .story-scroll {
      flex: 1 1 auto;
      min-height: 0;
      max-height: none;
    }
    .story-paper {
      max-width: 760px;
      margin-inline: auto;
      padding: 24px 18px max(26px, env(safe-area-inset-bottom));
    }
    .story-lead {
      font-size: 16px;
      line-height: 1.65;
    }
    .story-timeline {
      margin: 23px 0;
      gap: 12px;
    }
    .story-timeline div > span {
      font-size: 10px;
      max-width: 130px;
    }
    .story-timeline > div:last-child {
      text-align: right;
    }
    .story-reading h3 {
      font-size: 20px;
    }
    .story-reading p {
      font-size: 15px;
      line-height: 1.8;
    }
    /* Keep a screenshot compact on a small screen. The paper mount shrinks to
       the picture, so a capped picture never sits in a wide empty frame. */
    .screenshot-mount {
      width: fit-content;
      max-width: 100%;
      margin-inline: auto;
      padding: 6px;
    }
    .screenshot-mount img {
      width: auto;
      max-width: 100%;
      max-height: 34dvh;
    }
    .screenshot-mount::before,
    .screenshot-mount::after {
      width: 38px;
      height: 14px;
    }
    .screenshot-mount::before {
      left: -4px;
    }
    .screenshot-mount::after {
      right: -4px;
    }
    figcaption h3 {
      font-size: 29px;
    }
    .story-footer {
      align-items: start;
      flex-direction: column;
      gap: 17px;
    }
    .full-story {
      width: 100%;
      justify-content: space-between;
    }
  }
  /* A short frame has little height to give. Let a screenshot use more of it,
     so the picture stays readable next to the narrow text column. */
  @media (min-aspect-ratio: 1/1) and (max-height: 480px) {
    .screenshot-mount img {
      max-height: 46dvh;
    }
  }
</style>
