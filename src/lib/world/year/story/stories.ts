import { mount, unmount } from 'svelte';
import WallStory from '../../../ui/WallStory.svelte';
import { STOP_COUNT, stopIndexAt } from '../../route/route';

interface Story {
  element: HTMLDivElement;
  component: ReturnType<typeof mount>;
  /** The stop this card shows. */
  index: number;
  active: boolean;
}

/**
 * One screen-space card at every stop. The nearest card fades in as the reader
 * approaches and the last one fades out behind a short crossfade, so the card
 * never leaves the screen without a clickable button.
 */
export class StoryLayer {
  private stories: Story[] = [];
  private portrait = false;
  private phone = false;

  constructor(private readonly layer: HTMLDivElement) {}

  create(): void {
    for (let index = 0; index <= STOP_COUNT; index++) {
      const active = index === 0;
      const element = document.createElement('div');
      element.className = 'wall-copy';
      if (this.portrait) element.classList.add('is-portrait');
      if (this.phone) element.classList.add('is-phone');
      if (index === STOP_COUNT) element.classList.add('is-finale');
      element.style.opacity = active ? '1' : '0';
      element.inert = !active;
      element.setAttribute('aria-hidden', String(!active));
      const component = mount(WallStory, { target: element, props: { index } });
      // Stories live in screen space, so every viewport centres them the same way.
      this.layer.append(element);
      // The copy stays click-through; the story button opts back into pointer events.
      element.style.pointerEvents = 'none';
      this.stories.push({ element, component, index, active });
    }
  }

  resize(portrait: boolean, phone = false): void {
    this.portrait = portrait;
    this.phone = phone;
    for (const story of this.stories) {
      story.element.classList.toggle('is-portrait', portrait);
      story.element.classList.toggle('is-phone', phone);
    }
  }

  update(distance: number): void {
    const activeIndex = stopIndexAt(distance);
    for (const story of this.stories) {
      const active = story.index === activeIndex;
      if (active === story.active) continue;
      story.active = active;
      story.element.style.opacity = active ? '1' : '0';
      story.element.inert = !active;
      story.element.setAttribute('aria-hidden', String(!active));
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
