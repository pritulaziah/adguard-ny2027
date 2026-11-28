import * as THREE from 'three';
import {
  FACE_DEPTH,
  cutGeometry,
  curveSegmentsForSize,
  shapeGeometry,
  strokeGeometry,
  unitBirchLeafGeometry,
  unitLeafGeometry,
  unitMapleLeafGeometry,
  unitOakLeafGeometry,
  unitOvalGeometry,
  unitRectGeometry,
  unitStarGeometry,
  type Outline,
} from './paper-geometry';
import type { Placement } from './paper-placement';
import type { PaperGroup } from './paper-group';

/** One shape size: a single factor, or width, height, and depth. */
export type ShapeScale = number | [number, number, number];

/** Writes a child placement, so a static group and an object share one form. */
export function placementOf(
  x: number,
  y: number,
  z: number,
  scale: ShapeScale,
  rotate?: [number, number, number],
): Placement {
  const at: Placement = { x, y, z };
  if (rotate) at.rotate = rotate;
  if (typeof scale !== 'number') at.scale = scale;
  else if (scale !== 1) at.scale = [scale, scale, scale];
  return at;
}

/**
 * One node of the paper shape tree. Every node speaks the same verbs and
 * carries a placement in the frame of its owner. `put` decides where the
 * vertices go: a detail owns a mesh, a static group bakes into its owner. A
 * figure moves between the two uses by a change of receiver only.
 */
export abstract class PaperNode {
  /** Adds one painted shape with a placement local to this node. */
  protected abstract put(
    geometry: THREE.BufferGeometry,
    color: THREE.ColorRepresentation,
    x: number,
    y: number,
    z: number,
    rotate?: [number, number, number],
    scale?: [number, number, number],
  ): this;

  /** Adds one static group. Its shapes bake into the same mesh as this node. */
  abstract child(x?: number, y?: number, z?: number, scale?: ShapeScale, rotate?: [number, number, number]): PaperGroup;

  raw(
    geometry: THREE.BufferGeometry,
    color: THREE.ColorRepresentation,
    x = 0,
    y = 0,
    z = 0,
    rotate?: [number, number, number],
  ): this {
    return this.put(geometry, color, x, y, z, rotate);
  }

  box(
    width: number,
    height: number,
    depth: number,
    color: THREE.ColorRepresentation,
    x = 0,
    y = 0,
    z = 0,
    rotate?: [number, number, number],
  ): this {
    return this.put(new THREE.BoxGeometry(width, height, depth), color, x, y, z, rotate);
  }

  cut(
    outline: Outline,
    color: THREE.ColorRepresentation,
    x = 0,
    y = 0,
    z = 0,
    rotate?: [number, number, number],
    depth = FACE_DEPTH,
  ): this {
    return this.put(cutGeometry(outline, depth), color, x, y, z, rotate);
  }

  shape(
    shape: THREE.Shape,
    color: THREE.ColorRepresentation,
    x = 0,
    y = 0,
    z = 0,
    rotate?: [number, number, number],
    depth = FACE_DEPTH,
  ): this {
    return this.put(shapeGeometry(shape, depth), color, x, y, z, rotate);
  }

  oval(
    width: number,
    height: number,
    color: THREE.ColorRepresentation,
    x = 0,
    y = 0,
    z = 0,
    rotate?: [number, number, number],
    depth = FACE_DEPTH,
  ): this {
    const segments = curveSegmentsForSize(Math.max(width, height));
    return this.put(unitOvalGeometry(depth, segments), color, x, y, z, rotate, [width, height, 1]);
  }

  rect(
    width: number,
    height: number,
    color: THREE.ColorRepresentation,
    x = 0,
    y = 0,
    z = 0,
    rotate?: [number, number, number],
    depth = FACE_DEPTH,
  ): this {
    return this.put(unitRectGeometry(depth), color, x, y, z, rotate, [width, height, 1]);
  }

  mapleLeaf(
    size: number,
    color: THREE.ColorRepresentation,
    x = 0,
    y = 0,
    z = 0,
    rotate?: [number, number, number],
  ): this {
    return this.put(unitMapleLeafGeometry(), color, x, y, z, rotate, [size, size, 1]);
  }

  oakLeaf(
    size: number,
    color: THREE.ColorRepresentation,
    x = 0,
    y = 0,
    z = 0,
    rotate?: [number, number, number],
  ): this {
    return this.put(unitOakLeafGeometry(), color, x, y, z, rotate, [size, size, 1]);
  }

  birchLeaf(
    size: number,
    color: THREE.ColorRepresentation,
    x = 0,
    y = 0,
    z = 0,
    rotate?: [number, number, number],
  ): this {
    return this.put(unitBirchLeafGeometry(), color, x, y, z, rotate, [size, size, 1]);
  }

  leaf(
    width: number,
    height: number,
    color: THREE.ColorRepresentation,
    x = 0,
    y = 0,
    z = 0,
    rotate?: [number, number, number],
    depth = FACE_DEPTH,
  ): this {
    this.put(unitLeafGeometry(depth), color, x, y, z, rotate, [width, height, 1]);
    return this.put(
      strokeGeometry(
        [
          [0, 0.07],
          [0, height * 0.86],
        ],
        0.012,
      ),
      '#b9b491',
      x,
      y,
      z + 0.05,
      rotate,
    );
  }

  star(radius: number, color: THREE.ColorRepresentation, x = 0, y = 0, z = 0, rotate?: [number, number, number]): this {
    return this.put(unitStarGeometry(), color, x, y, z, rotate, [radius, radius, 1]);
  }

  stroke(points: Outline, color: THREE.ColorRepresentation, width = 0.025, z = 0.1): this {
    return this.put(strokeGeometry(points, width), color, 0, 0, z);
  }
}
