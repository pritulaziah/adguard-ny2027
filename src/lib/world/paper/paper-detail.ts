import * as THREE from 'three';
import { PaperBatch } from './paper-batch';
import { PaperGroup } from './paper-group';
import { PaperNode, placementOf, type ShapeScale } from './paper-node';
import type { PaperAssets } from './paper-assets';
import { matrixOf, type Placement } from './paper-placement';

/**
 * One object of the scenery that owns a mesh. Static shapes bake into its own
 * batch. `part()` adds a movable child with a mesh of its own; `child()` adds a
 * static group whose shapes bake here. The type states the owner, so a caller
 * never asks whether this node holds geometry.
 */
export class PaperDetail extends PaperNode {
  readonly group: THREE.Group;
  private readonly batch = new PaperBatch();
  private readonly parts: PaperDetail[] = [];

  constructor(assets: PaperAssets, parent: THREE.Object3D, name: string, x: number, y: number, z: number, scale = 1) {
    super(assets);
    this.group = new THREE.Group();
    this.group.name = name;
    this.group.position.set(x, y, z);
    this.group.scale.setScalar(scale);
    parent.add(this.group);
    // A detail stays put. `part` and the motion code turn updates back on.
    this.group.matrixAutoUpdate = false;
    this.group.updateMatrix();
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
    this.batch.add(geometry, color, { x, y, z, rotate, scale });
    return this;
  }

  /** Adds vertices of one static group of this detail. The group places them. */
  addShape(geometry: THREE.BufferGeometry, color: THREE.ColorRepresentation, at: Placement | THREE.Matrix4): void {
    this.batch.add(geometry, color, at);
  }

  /** Adds a movable part with its own mesh, so the motion can move it alone. */
  part(name: string, x = 0, y = 0, z = 0, scale: ShapeScale = 1, rotate?: [number, number, number]): PaperDetail {
    const part = new PaperDetail(this.assets, this.group, name, x, y, z, typeof scale === 'number' ? scale : 1);
    if (typeof scale !== 'number') part.group.scale.set(scale[0], scale[1], scale[2]);
    if (rotate) part.group.rotation.set(rotate[0], rotate[1], rotate[2]);
    part.group.matrixAutoUpdate = true;
    part.group.updateMatrix();
    this.parts.push(part);
    return part;
  }

  child(x = 0, y = 0, z = 0, scale: ShapeScale = 1, rotate?: [number, number, number]): PaperGroup {
    const frame = new THREE.Matrix4();
    const local = matrixOf(placementOf(x, y, z, scale, rotate));
    if (local) frame.copy(local);
    return new PaperGroup(this.assets, this, frame);
  }

  /** Builds the static shapes of this detail into one geometry. */
  buildGeometry(): THREE.BufferGeometry | null {
    return this.batch.build();
  }

  /** Builds this detail and every part into one mesh each. */
  build(): THREE.Mesh | null {
    for (const part of this.parts) part.build();
    const geometry = this.buildGeometry();
    if (!geometry) return null;
    const mesh = new THREE.Mesh(geometry, this.assets.sheet());
    mesh.name = `${this.group.name}-mesh`;
    this.group.add(mesh);
    return mesh;
  }
}
