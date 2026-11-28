import { controlsHelpOpen } from '../../content/controls-help';
import { openStoryId } from '../../content/story-modal';

/**
 * One reading of the content overlays that cover the canvas: the story dialog
 * and the keyboard help. The world pauses its frame loop while an overlay is
 * open, and the input reads the same object through one predicate, so neither
 * of them needs a store subscription of its own.
 */
export class OverlayState {
  private storyOpen = false;
  private helpOpen = false;
  private readonly unsubscribe: () => void;

  constructor() {
    const offStory = openStoryId.subscribe(value => {
      this.storyOpen = !!value;
    });
    const offHelp = controlsHelpOpen.subscribe(value => {
      this.helpOpen = !!value;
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

  destroy(): void {
    this.unsubscribe();
    this.storyOpen = false;
    this.helpOpen = false;
  }
}
