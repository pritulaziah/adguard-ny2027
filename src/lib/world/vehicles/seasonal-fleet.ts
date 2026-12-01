import type * as THREE from 'three';
import { FINALE_CAR_X } from '../route/finale';
import type { PaperAssets } from '../paper/paper-assets';
import { VanExhaust } from './exhaust';
import { PaperRetroVan } from './retro-van';

/** The one retro van and its exhaust. */
export class SeasonalFleet {
  private readonly van: PaperRetroVan;
  private readonly exhaust: VanExhaust;
  private prevX = 0;
  private disposed = false;

  constructor(assets: PaperAssets, scene: THREE.Scene) {
    this.van = new PaperRetroVan(assets, scene);
    this.exhaust = new VanExhaust(assets, scene);
  }

  update(distance: number, delta: number, time: number, reduced: boolean, finaleOffset = 0): void {
    if (this.disposed) return;
    const dt = Math.max(delta, 1 / 120);
    const vanX = Math.max(-10, Math.min(distance, FINALE_CAR_X)) + finaleOffset;
    const speed = (vanX - this.prevX) / dt;
    const moving = Math.abs(speed) > 0.08;

    this.van.update(vanX, time, moving, reduced);
    this.exhaust.update(vanX, speed, delta, reduced, this.van.group.position.y - 0.34, this.van.group.rotation.z);

    this.prevX = vanX;
  }

  /** Removes the van and its puffs, and releases their geometry. */
  destroy(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.van.destroy();
    this.exhaust.destroy();
  }
}
