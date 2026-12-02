import { openStoryId } from '../../content/story-modal';

/**
 * One reading of the story dialog that covers the canvas.
 * The shell owns this object, so the frame loop and the
 * world input read the same state and no world subscribes to a content store.
 */
export class OverlayState {
  private storyOpen = false;
  private readonly listeners = new Set<() => void>();
  private readonly unsubscribe: () => void;

  constructor() {
    // Switching between stories keeps the same pause state.
    this.unsubscribe = openStoryId.subscribe(value => {
      const next = !!value;
      if (next === this.storyOpen) return;
      this.storyOpen = next;
      for (const listener of this.listeners) listener();
    });
  }

  /** True while the story dialog is open. The frame loop pauses for it. */
  get story(): boolean {
    return this.storyOpen;
  }

  /** True while an overlay covers the canvas and takes the input. */
  get open(): boolean {
    return this.storyOpen;
  }

  /** Calls the listener whenever an overlay opens or closes. Returns an unsubscribe. */
  watch(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  destroy(): void {
    this.unsubscribe();
    this.listeners.clear();
    this.storyOpen = false;
  }
}
