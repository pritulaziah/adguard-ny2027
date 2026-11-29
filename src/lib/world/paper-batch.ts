import * as THREE from 'three';
import { foldShading } from './paper-geometry';
import { matrixOf, type Placement } from './paper-placement';

const scratchVertex = new THREE.Vector3();
/** Vertices in the first buffer of a batch. Growth doubles from here. */
const INITIAL_CAPACITY = 1024;

/**
 * Collects painted shapes and writes their transformed vertices straight into
 * growable typed buffers. One buffer per batch means one draw call, and no
 * per-shape geometry clone, paint pass, or merge pass at build time.
 *
 * The buffers hold vertices, not boxed numbers, and they grow by doubling. A
 * built geometry takes the used part as a view of its buffer, so the build
 * copies no vertex data. `build()` hands the buffer to the geometry and the
 * next `add` starts a new one.
 */
export class PaperBatch {
  private positions = new Float32Array(0);
  private colors = new Float32Array(0);
  private vertices = 0;
  private parts = 0;

  get size(): number {
    return this.parts;
  }

  add(
    geometry: THREE.BufferGeometry,
    color: THREE.ColorRepresentation,
    at: Placement | THREE.Matrix4 = {},
    side?: THREE.ColorRepresentation,
  ): this {
    const matrix = at instanceof THREE.Matrix4 ? at : matrixOf(at);
    const position = geometry.getAttribute('position') as THREE.BufferAttribute;
    const index = geometry.getIndex();
    const total = index ? index.count : position.count;

    // An extrusion has exactly two groups: lid and folded side walls.
    // Box and cylinder groups stay flat, as `paint` did before.
    const { base, edge, folded } = foldShading(geometry, color, geometry.groups.length === 2 ? 1 : undefined, side);
    this.reserve(total);
    const positions = this.positions;
    const colors = this.colors;
    let write = this.vertices * 3;
    for (let i = 0; i < total; i++) {
      const vertex = index ? index.getX(i) : i;
      scratchVertex.fromBufferAttribute(position, vertex);
      if (matrix) scratchVertex.applyMatrix4(matrix);
      positions[write] = scratchVertex.x;
      positions[write + 1] = scratchVertex.y;
      positions[write + 2] = scratchVertex.z;
      const shade = folded && folded[vertex] ? edge : base;
      colors[write] = shade.r;
      colors[write + 1] = shade.g;
      colors[write + 2] = shade.b;
      write += 3;
    }

    this.vertices += total;
    this.parts++;
    return this;
  }

  build(): THREE.BufferGeometry | null {
    if (this.parts === 0) return null;
    const end = this.vertices * 3;
    const geometry = new THREE.BufferGeometry();
    // The view states the used range. The spare capacity stays in the buffer,
    // and no copy runs at the end of the build.
    geometry.setAttribute('position', new THREE.BufferAttribute(this.positions.subarray(0, end), 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(this.colors.subarray(0, end), 3));
    geometry.computeBoundingSphere();
    this.positions = new Float32Array(0);
    this.colors = new Float32Array(0);
    this.vertices = 0;
    this.parts = 0;
    return geometry;
  }

  /** Makes room for `count` more vertices, doubling the two buffers together. */
  private reserve(count: number): void {
    const needed = this.vertices + count;
    if (needed * 3 <= this.positions.length) return;
    let capacity = Math.max(INITIAL_CAPACITY, this.positions.length / 3);
    while (capacity < needed) capacity *= 2;
    const positions = new Float32Array(capacity * 3);
    positions.set(this.positions);
    const colors = new Float32Array(capacity * 3);
    colors.set(this.colors);
    this.positions = positions;
    this.colors = colors;
  }
}
