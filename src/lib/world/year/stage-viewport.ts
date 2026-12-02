import { PixelRatioGovernor } from './pixel-ratio-governor';

/** The stage box that the viewport measured and passed to the world. */
export interface StageBox {
  width: number;
  height: number;
}

/** The drawing buffer commands that the viewport applies. */
export interface StageBuffer {
  setPixelRatio(ratio: number): void;
  setSize(width: number, height: number, updateStyle?: boolean): void;
}

export interface StageViewportOptions {
  /** The stage element that the viewport measures. */
  host: HTMLElement;
  /** The drawing buffer that the viewport scales and sizes. */
  buffer: StageBuffer;
  /** Reads the device ratio. The window value is the default. */
  deviceRatio?: () => number;
  /** Receives the measured box, so the world takes the same numbers. */
  onResize?: (box: StageBox) => void;
}

/**
 * The one owner of the stage size and the drawing buffer scale. It measures the
 * host on a change, applies the same box to the buffer and the world, and drops
 * the buffer scale only after the governor measured a run of slow frames.
 */
export class StageViewport {
  private readonly host: HTMLElement;
  private readonly buffer: StageBuffer;
  private readonly deviceRatio: () => number;
  private readonly onResize: (box: StageBox) => void;
  private readonly observer: ResizeObserver;
  private readonly governor: PixelRatioGovernor;
  private box: StageBox | null = null;

  constructor(options: StageViewportOptions) {
    this.host = options.host;
    this.buffer = options.buffer;
    this.deviceRatio = options.deviceRatio ?? (() => window.devicePixelRatio);
    this.onResize = options.onResize ?? (() => {});
    this.governor = new PixelRatioGovernor(this.deviceRatio());
    this.observer = new ResizeObserver(() => this.sync());
    this.observer.observe(this.host);
    this.sync();
  }

  /** The last measured box, or null while the stage has no size. */
  get size(): StageBox | null {
    return this.box;
  }

  /** The drawing buffer scale for the current quality step. */
  get ratio(): number {
    return this.governor.current;
  }

  /** Measures the host once and applies the box to the buffer and the world. */
  sync(): void {
    const width = this.host.clientWidth;
    const height = this.host.clientHeight;
    if (!width || !height) return;
    const box = { width, height };
    this.box = box;
    // A window that moved to another screen keeps its quality step.
    this.governor.setDeviceRatio(this.deviceRatio());
    this.buffer.setPixelRatio(this.governor.current);
    this.buffer.setSize(width, height, false);
    this.onResize(box);
  }

  /**
   * Feeds the measured frame interval. It resizes the drawing buffer only on a
   * scale change, so a steady frame never touches the buffer.
   */
  sample(frameMs: number): void {
    const ratio = this.governor.sample(frameMs);
    if (ratio === null || !this.box) return;
    this.buffer.setPixelRatio(ratio);
    this.buffer.setSize(this.box.width, this.box.height, false);
  }

  /** Stops the one observer. */
  disconnect(): void {
    this.observer.disconnect();
  }
}
