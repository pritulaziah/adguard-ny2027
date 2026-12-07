import * as THREE from 'three';
import type { PaperAssets } from '../../paper/paper-assets';
import { PaperDetail } from '../../paper/paper-detail';
import { shapeFrom } from '../../paper/paper-geometry';
import { LADYBIRD_INK, LADYBIRD_RED, LADYBIRD_ORANGE, LADYBIRD_GOLD } from '../../paper/paper-colors';
import { GROUND_TOP_Y, stopX } from '../../route/route';

/** Small spring ground details. The three colours multiply the white wing paper. */
export const LADYBIRD_SPOTS = [
  { stop: 2, offset: -0.9, z: 0.2, scale: 0.43, color: LADYBIRD_RED },
  { stop: 3, offset: -1.55, z: 0.25, scale: 0.4, color: LADYBIRD_ORANGE },
  { stop: 3, offset: 1.45, z: 0.25, scale: 0.45, color: LADYBIRD_GOLD },
] as const;

/** Three independently crawling beetles share one paper mesh and one draw call. */
export class Ladybirds {
  private readonly mesh: THREE.InstancedMesh;
  private readonly pose = new THREE.Object3D();
  private readonly centerX = (stopX(2) + stopX(3)) / 2;
  private resting = false;
  private destroyed = false;

  constructor(assets: PaperAssets, parent: THREE.Group) {
    this.mesh = new THREE.InstancedMesh(createLadybirdGeometry(assets), assets.sheet(), LADYBIRD_SPOTS.length);
    this.mesh.name = 'paper-ladybirds';
    this.mesh.position.x = this.centerX;
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (const [index, spot] of LADYBIRD_SPOTS.entries()) {
      this.mesh.setColorAt(index, new THREE.Color(spot.color));
    }
    parent.add(this.mesh);
    this.update(0, true, this.centerX);
    this.mesh.computeBoundingSphere();
    // The crawl stays inside this margin, so culling needs no per-frame bounds work.
    if (this.mesh.boundingSphere) this.mesh.boundingSphere.radius += 0.25;
  }

  update(time: number, reduced: boolean, distance: number): void {
    if (this.destroyed || Math.abs(distance - this.centerX) > 21 || (reduced && this.resting)) return;
    for (const [index, spot] of LADYBIRD_SPOTS.entries()) {
      const beat = time * 0.12 + index * 2.1;
      this.pose.position.set(
        stopX(spot.stop) + spot.offset - this.centerX + (reduced ? 0 : Math.sin(beat) * 0.13),
        GROUND_TOP_Y + 0.003,
        spot.z,
      );
      const direction = reduced ? (index % 2 === 0 ? 1 : -1) : Math.cos(beat) < 0 ? -1 : 1;
      this.pose.scale.set(spot.scale * direction, spot.scale, spot.scale);
      this.pose.updateMatrix();
      this.mesh.setMatrixAt(index, this.pose.matrix);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
    this.resting = reduced;
  }

  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    this.mesh.removeFromParent();
    this.mesh.geometry.dispose();
    this.mesh.dispose();
  }
}

function createLadybirdGeometry(assets: PaperAssets): THREE.BufferGeometry {
  const bug = new PaperDetail(assets, new THREE.Group(), 'ladybird-template', 0, 0, 0);
  // All cuts face the reader, just like the snail. Depth only separates the paper layers.
  for (const side of [-1, 1]) {
    const depth = side < 0 ? -0.06 : -0.04;
    for (const x of [-0.13, -0.015, 0.105]) {
      const offset = side < 0 ? -0.018 : 0;
      bug.stroke(
        [
          [x + offset, 0.095],
          [x + offset + 0.008, 0.033],
          [x + offset + 0.03, 0.006],
        ],
        LADYBIRD_INK,
        0.012,
        depth,
      );
    }
  }
  bug.oval(0.34, 0.09, LADYBIRD_INK, 0, 0.085, -0.02, undefined, 0.018);
  bug.oval(0.13, 0.13, LADYBIRD_INK, 0.2, 0.115, -0.02, undefined, 0.018);
  bug.stroke(
    [
      [0.23, 0.15],
      [0.255, 0.18],
    ],
    LADYBIRD_INK,
    0.009,
    -0.04,
  );
  bug.stroke(
    [
      [0.245, 0.12],
      [0.28, 0.13],
    ],
    LADYBIRD_INK,
    0.009,
    -0.04,
  );
  const wing = shapeFrom(s => {
    s.moveTo(-0.18, 0.075);
    s.bezierCurveTo(-0.225, 0.19, -0.13, 0.31, -0.015, 0.315);
    s.bezierCurveTo(0.11, 0.32, 0.2, 0.22, 0.18, 0.1);
    s.quadraticCurveTo(0.02, 0.055, -0.18, 0.075);
    s.closePath();
  });
  bug.shape(wing, '#dedbd4', 0.01, -0.005, 0, undefined, 0.018);
  bug.shape(wing, '#ffffff', 0, 0, 0.02, undefined, 0.018);
  bug.stroke(
    [
      [0.055, 0.293],
      [0.015, 0.22],
      [-0.005, 0.14],
      [0.005, 0.08],
    ],
    LADYBIRD_INK,
    0.009,
    0.04,
  );
  for (const [x, y, size] of [
    [-0.11, 0.16, 0.047],
    [-0.045, 0.255, 0.043],
    [0.09, 0.2, 0.052],
    [0.08, 0.115, 0.032],
  ]) {
    bug.oval(size, size, LADYBIRD_INK, x, y, 0.04, undefined, 0.008);
  }
  const geometry = bug.buildGeometry();
  if (!geometry) throw new Error('Ladybird paper geometry is empty');
  return geometry;
}
