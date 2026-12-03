import type * as THREE from 'three';
import type { MascotName } from '../../../content/i18n';
import { STORY_END, STOP_SPACING } from '../../route/route';
import { requestPortrait } from './paper-sprite';

/**
 * How far before the finale the portraits start to download. One stop leaves
 * the reader several seconds of scrolling, enough for a slow link, and starts
 * well before the mascots come into view.
 */
export const PORTRAIT_LOAD_AHEAD = STOP_SPACING;

const NAMES: MascotName[] = ['agnar', 'tengu', 'diana'];

/**
 * The three finale portraits. The sprites and their shadows build with the
 * scene, but the pictures wait for the route to come near the finale, so the
 * first frame never holds 430 KB that the reader may not reach. A sprite stays
 * hidden until its promise settles, so a late picture shows no bare rectangle.
 */
export class PortraitLoad {
  /** One picture per sprite. */
  readonly textures: Record<MascotName, Promise<THREE.Texture>>;
  private readonly resolve: Record<MascotName, (texture: THREE.Texture) => void>;
  private readonly reject: Record<MascotName, (cause: unknown) => void>;
  private requested = false;

  constructor(private readonly request: (name: MascotName) => Promise<THREE.Texture> = requestPortrait) {
    this.textures = {} as Record<MascotName, Promise<THREE.Texture>>;
    this.resolve = {} as Record<MascotName, (texture: THREE.Texture) => void>;
    this.reject = {} as Record<MascotName, (cause: unknown) => void>;
    for (const name of NAMES) {
      this.textures[name] = new Promise<THREE.Texture>((resolve, reject) => {
        this.resolve[name] = resolve;
        this.reject[name] = reject;
      });
    }
  }

  /** True once the downloads have started. They start one time only. */
  get started(): boolean {
    return this.requested;
  }

  /** Starts all three downloads when the route enters the window before the finale. */
  load(distance: number): void {
    if (this.requested || distance < STORY_END - PORTRAIT_LOAD_AHEAD) return;
    this.requested = true;
    for (const name of NAMES) {
      this.request(name).then(this.resolve[name], this.reject[name]);
    }
  }
}
