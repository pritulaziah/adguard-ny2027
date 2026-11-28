import { controlsHelpOpen } from '../../content/controls-help';
import { openStoryId } from '../../content/story-modal';

/**
 * One reading of the content overlays that cover the canvas: the story dialog
 * and the keyboard help. The shell owns this object, so the frame loop and the
 * world input read the same state and no world subscribes to a content store.
 */
export class OverlayState {
  private storyOpen = false;
  private helpOpen = false;
  private readonly listeners = new Set<() => void>();
  private readonly unsubscribe: () => void;

  constructor() {
    // The open flag changes far less often than the stores report, so notify only
    // on a real change and keep the previous value in this closure.
    let open = false;
    const sync = (): void => {
      const next = this.storyOpen || this.helpOpen;
      if (next === open) return;
      open = next;
      for (const listener of this.listeners) listener();
    };
    const offStory = openStoryId.subscribe(value => {
      this.storyOpen = !!value;
      sync();
    });
    const offHelp = controlsHelpOpen.subscribe(value => {
      this.helpOpen = !!value;
      sync();
    });
    this.unsubscribe = () => {
      offStory();
      offHelp();
    };
  }

  /** True while the story dialog is open. The frame loop pauses for it. */
  get story(): boolean {
    return this.storyOpen;
  }

  /** True while an overlay covers the canvas and takes the input. */
  get open(): boolean {
    return this.storyOpen || this.helpOpen;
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
    this.helpOpen = false;
  }
}
