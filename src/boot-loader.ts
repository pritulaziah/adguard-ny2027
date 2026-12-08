/**
 * The loader that `index.html` paints before this script runs. It owns the
 * markup in the document, not a component, so the first frame shows a card
 * while the scene bundle is still downloading. The class writes the progress
 * and removes the card; it never creates it, because a loader built by a
 * script would arrive after the download it announces.
 */
export class BootLoader {
  private percent = -1;
  private readonly fill: HTMLElement | null;
  private readonly bar: HTMLElement | null;
  private readonly dots: HTMLElement[];

  constructor(private readonly root: HTMLElement) {
    this.fill = root.querySelector<HTMLElement>('.loading-fill');
    this.bar = root.querySelector<HTMLElement>('.loading-track');
    this.dots = [...root.querySelectorAll<HTMLElement>('.loading-dot')];
  }

  /** The loader of the document, or null when the page has none. */
  static find(id = 'boot'): BootLoader | null {
    if (typeof document === 'undefined') return null;
    const root = document.getElementById(id);
    return root ? new BootLoader(root) : null;
  }

  /**
   * Shows the completed share of the build. The document is written only when
   * the whole percent changes, so a build that reports many small steps does
   * not touch the layout on every one of them.
   */
  update(progress: number): void {
    const percent = Math.round(100 * Math.min(1, Math.max(0, progress)));
    if (percent === this.percent) return;
    this.percent = percent;
    if (this.fill) this.fill.style.width = `${percent}%`;
    this.bar?.setAttribute('aria-valuenow', String(percent));
    for (const dot of this.dots) {
      const at = Number(dot.dataset.at ?? 0) * 100;
      dot.classList.toggle('is-active', percent >= at);
    }
  }

  /** Takes the card away; the scene or the error state owns the screen from here. */
  hide(): void {
    this.root.remove();
  }
}
