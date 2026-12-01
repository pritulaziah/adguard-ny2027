import * as THREE from 'three';
import { PaperNode, placementOf, type ShapeScale } from './paper-node';
import { matrixOf } from './paper-placement';
import type { PaperAssets } from './paper-assets';
import type { PaperDetail } from './paper-detail';

const scratchWorld = new THREE.Matrix4();

/**
 * A static group of one detail. It owns no mesh and no batch: its shapes bake
 * into the mesh of the detail that owns it, with the group placement applied.
 * A group is always static, so it must not become a motion target.
 */
export class PaperGroup extends PaperNode {
  constructor(
    assets: PaperAssets,
    private readonly owner: PaperDetail,
    private readonly frame: THREE.Matrix4,
  ) {
    super(assets);
  }

  private world(
    x: number,
    y: number,
    z: number,
    rotate?: [number, number, number],
    scale?: [number, number, number],
  ): THREE.Matrix4 {
    const local = matrixOf({ x, y, z, rotate, scale });
    if (!local) return this.frame;
    return scratchWorld.copy(this.frame).multiply(local);
  }

  protected put(
    geometry: THREE.BufferGeometry,
    color: THREE.ColorRepresentation,
    x = 0,
    y = 0,
    z = 0,
    rotate?: [number, number, number],
    scale?: [number, number, number],
  ): this {
    this.owner.addShape(geometry, color, this.world(x, y, z, rotate, scale));
    return this;
  }

  child(x = 0, y = 0, z = 0, scale: ShapeScale = 1, rotate?: [number, number, number]): PaperGroup {
    const frame = new THREE.Matrix4().copy(this.frame);
    const local = matrixOf(placementOf(x, y, z, scale, rotate));
    if (local) frame.multiply(local);
    return new PaperGroup(this.assets, this.owner, frame);
  }
}
