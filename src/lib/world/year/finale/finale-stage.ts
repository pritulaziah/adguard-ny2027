import type * as THREE from 'three';
import { FINALE_CAR_X } from '../../route/finale';
import type { PaperAssets } from '../../paper/paper-assets';
import { ROAD_Z, type JourneyMotion } from '../../route/route';
import type { CameraRig } from '../camera/camera';
import { FinaleDeparture } from './finale-departure';
import { FinaleFireworks } from './fireworks';

/**
 * The finale handoff: the van leaves the last stop while the paper bursts greet
 * the reader. Owns the departure timer, the bursts, and the room the van needs
 * beyond the right edge, so the world asks one object for the offset.
 */
export class FinaleStage {
  private readonly departure = new FinaleDeparture();
  private readonly fireworks: FinaleFireworks;

  constructor(
    assets: PaperAssets,
    scene: THREE.Scene,
    private readonly camera: THREE.PerspectiveCamera,
    private readonly rig: CameraRig,
    private readonly reduced: boolean,
  ) {
    this.fireworks = new FinaleFireworks(assets, scene, camera, reduced);
  }

  resize(width: number, height: number): void {
    this.fireworks.resize(width, height);
  }

  /** Advances the handoff and returns the van offset for this frame. */
  update(delta: number, motion: JourneyMotion, cameraSettled: boolean, portrait: boolean): number {
    // Leave room for the entire van beyond the right edge.
    const halfView = (this.camera.position.z - ROAD_Z + 0.7) * this.rig.halfViewTan * this.camera.aspect;
    const exitOffset = Math.max(0, this.camera.position.x + halfView + 5 - FINALE_CAR_X);
    const offset = this.departure.update(delta, motion.committedToFinale, this.reduced, exitOffset);
    const atFinale = motion.finished && !motion.moving && cameraSettled;
    this.fireworks.update(delta, motion.distance, atFinale && this.departure.complete, portrait);
    return offset;
  }

  destroy(): void {
    this.fireworks.destroy();
  }
}
