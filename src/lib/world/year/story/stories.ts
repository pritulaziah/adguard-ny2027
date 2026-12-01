import { mount, unmount } from 'svelte';
import * as THREE from 'three';
import WallStory from '../../../ui/WallStory.svelte';
import { STOP_COUNT, stopX } from '../../route/route';
import { FINALE_STORY_X } from '../../route/finale';

interface Story {
  element: HTMLDivElement;
  component: ReturnType<typeof mount>;
  x: number;
  /** Last states written to the DOM, so a still frame does no style work. */
  shown: boolean;
  active: boolean;
  opacity: number;
}

/** One screen-space story card above every stop. */
export class StoryLayer {
  private stories: Story[] = [];
  /** The last viewport shape, so a card created later starts in the right layout. */
  private portrait = false;

  constructor(private readonly layer: HTMLDivElement) {}

  create(): void {
    for (let index = 0; index <= STOP_COUNT; index++) {
      const x = index === STOP_COUNT ? FINALE_STORY_X : stopX(index);
      const element = document.createElement('div');
      element.className = 'wall-copy';
      if (this.portrait) element.classList.add('is-portrait');
      if (index === STOP_COUNT) element.classList.add('is-finale');
      const component = mount(WallStory, { target: element, props: { index } });
      // Stories live in screen space, so every viewport centres them the same way
      // and keeps text steady while the 3D planes shift behind and in front.
      this.layer.append(element);
      // The copy stays click-through; the story button opts back into pointer events.
      element.style.pointerEvents = 'none';
      this.stories.push({ element, component, x, shown: true, active: false, opacity: 1 });
    }
  }

  resize(portrait: boolean): void {
    this.portrait = portrait;
    for (const story of this.stories) story.element.classList.toggle('is-portrait', portrait);
  }

  update(distance: number): void {
    const storyDistance = Math.min(distance, FINALE_STORY_X);
    for (const story of this.stories) {
      const absDiff = Math.abs(story.x - storyDistance);
      const opacity = 1 - THREE.MathUtils.smoothstep(absDiff, 1.5, 4.7);
      const shown = opacity > 0.004;
      const active = shown && opacity > 0.85;
      if (shown !== story.shown) {
        story.shown = shown;
        story.element.style.display = shown ? '' : 'none';
      }
      // The card is a screen-space DOM box, so quantize the opacity to 0.01:
      // a step that small is invisible, and a moving card writes five times less.
      const rounded = Math.round(opacity * 100) / 100;
      if (shown && rounded !== story.opacity) {
        story.opacity = rounded;
        story.element.style.opacity = rounded.toFixed(2);
      }
      // Touch the DOM only when the state really changes.
      if (active !== story.active) {
        story.active = active;
        story.element.inert = !active;
        story.element.setAttribute('aria-hidden', String(!active));
      }
    }
  }

  destroy(): void {
    for (const story of this.stories) {
      void unmount(story.component);
      story.element.remove();
    }
    this.stories = [];
  }
}
