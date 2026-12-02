import * as THREE from 'three';
import type { PaperAssets } from '../../paper/paper-assets';
import { TRACK_LENGTH } from '../../route/route';
import { FLOOR_RAMP } from '../../route/seasons';

/** Seamless seasonal floor under the whole route. */
export function createFloor(assets: PaperAssets, parent: THREE.Object3D): void {
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(TRACK_LENGTH + 115, 26),
    assets.seasonal(FLOOR_RAMP, { grainStrength: 0.07 }),
  );
  floor.name = 'seasonal-paper-floor';
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(TRACK_LENGTH / 2, -1.22, 2);
  parent.add(floor);
}
