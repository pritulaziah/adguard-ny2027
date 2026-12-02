import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/** A closed or open polyline in the local plane, from which paper is cut. */
export type Outline = Array<[number, number]>;

export const FACE_DEPTH = 0.045;
export const STROKE_DEPTH = 0.012;

/** Shade of the folded side walls, relative to the lid colour. */
const FOLD = 0.72;

/** Tessellation of a small paper curve. The cut is a few pixels wide. */
export const CURVE_SEGMENTS = 8;
/** Tessellation of a large paper curve, where the facets start to show. */
const CURVE_SEGMENTS_FINE = 12;
/** Curves wider than this many world units get the fine tessellation. */
const FINE_SIZE = 0.6;

/** Tessellation for a curved shape of this size, its widest extent in world units. */
export function curveSegmentsForSize(size: number): number {
  return size >= FINE_SIZE ? CURVE_SEGMENTS_FINE : CURVE_SEGMENTS;
}

/** Farthest point of the outline from the local origin, in world units. */
function shapeRadius(shape: THREE.Shape): number {
  let radius = 0;
  for (const point of shape.getPoints(4)) radius = Math.max(radius, Math.hypot(point.x, point.y));
  return radius;
}

function extrude(shape: THREE.Shape, depth: number, segments = CURVE_SEGMENTS): THREE.BufferGeometry {
  return new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: segments });
}

/** One closed shape from a set of draw calls. */
export function shapeFrom(draw: (shape: THREE.Shape) => void): THREE.Shape {
  const shape = new THREE.Shape();
  draw(shape);
  return shape;
}

/** One closed shape from a polyline in the local plane. */
function outlineShape(outline: Outline): THREE.Shape {
  const shape = new THREE.Shape();
  outline.forEach(([x, y], index) => (index ? shape.lineTo(x, y) : shape.moveTo(x, y)));
  shape.closePath();
  return shape;
}

export interface FoldShading {
  base: THREE.Color;
  edge: THREE.Color;
  folded: Uint8Array | null;
}

// The mask of one geometry never changes, and the shared templates are added
// many times at build time. Weak keys keep both caches out of the lifetime of
// a world: a geometry that no longer draws releases its mask.
const foldMasks = new WeakMap<THREE.BufferGeometry, Map<number, Uint8Array | null>>();
/** Parsed lid colours, shared by every shape that names the same value. */
const lidColors = new Map<string, THREE.Color>();
/** Darkened fold colours, shared by every shape with the same lid colour. */
const foldColors = new Map<string, THREE.Color>();

/** One parsed colour. A named value is parsed once and then shared. */
function colorOf(value: THREE.ColorRepresentation): THREE.Color {
  if (typeof value !== 'string') return new THREE.Color(value);
  let color = lidColors.get(value);
  if (!color) {
    color = new THREE.Color(value);
    lidColors.set(value, color);
  }
  return color;
}

/** The darkened fold colour of one named lid colour, shaded once. */
function foldColor(base: THREE.Color, value: THREE.ColorRepresentation): THREE.Color {
  if (typeof value !== 'string') return base.clone().multiplyScalar(FOLD);
  let color = foldColors.get(value);
  if (!color) {
    color = base.clone().multiplyScalar(FOLD);
    foldColors.set(value, color);
  }
  return color;
}

/** Marks the vertices that belong to the material group `foldIndex`. */
function foldMask(geometry: THREE.BufferGeometry, foldIndex: number | undefined): Uint8Array | null {
  if (foldIndex === undefined) return null;
  let masks = foldMasks.get(geometry);
  if (!masks) {
    masks = new Map();
    foldMasks.set(geometry, masks);
  }
  const cached = masks.get(foldIndex);
  if (cached !== undefined) return cached;
  const position = geometry.getAttribute('position') as THREE.BufferAttribute;
  const index = geometry.getIndex();
  const total = index ? index.count : position.count;
  let folded: Uint8Array | null = null;
  for (const group of geometry.groups) {
    if (group.materialIndex !== foldIndex) continue;
    folded ??= new Uint8Array(position.count);
    const end = Math.min(group.start + group.count, total);
    for (let i = group.start; i < end; i++) folded[index ? index.getX(i) : i] = 1;
  }
  masks.set(foldIndex, folded);
  return folded;
}

/**
 * Resolves the lid colour and the fold colour of a shape, and marks the
 * vertices of the folded side walls. `paint` and `PaperBatch` share this rule,
 * so a folded edge gets the same shade in both paths. The colours are shared
 * between calls, so a caller must not change them.
 */
export function foldShading(
  geometry: THREE.BufferGeometry,
  value: THREE.ColorRepresentation,
  foldIndex?: number,
  side?: THREE.ColorRepresentation,
): FoldShading {
  const base = colorOf(value);
  const folded = foldMask(geometry, foldIndex);
  if (!folded) return { base, edge: base, folded };
  const edge = side === undefined ? foldColor(base, value) : colorOf(side);
  return { base, edge, folded };
}

/** Bakes the base colour into the color attribute. */
export function paint(
  geometry: THREE.BufferGeometry,
  value: THREE.ColorRepresentation,
  foldIndex?: number,
  side?: THREE.ColorRepresentation,
): THREE.BufferGeometry {
  const { base, edge, folded } = foldShading(geometry, value, foldIndex, side);
  const count = geometry.attributes.position.count;
  const data = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const shade = folded && folded[i] ? edge : base;
    data[i * 3] = shade.r;
    data[i * 3 + 1] = shade.g;
    data[i * 3 + 2] = shade.b;
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(data, 3));
  return geometry;
}

export function cutGeometry(outline: Outline, depth = FACE_DEPTH): THREE.BufferGeometry {
  return extrude(outlineShape(outline), depth);
}

/** One unit oval: one unit wide and one unit high, centred at the origin. */
export function createUnitOvalGeometry(depth = FACE_DEPTH, segments = CURVE_SEGMENTS): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.absellipse(0, 0, 0.5, 0.5, 0, Math.PI * 2, false, 0);
  return extrude(shape, depth, segments);
}

/** One unit rectangle: one unit wide and one unit high, from y = 0 to 1. */
export function createUnitRectGeometry(depth = FACE_DEPTH): THREE.BufferGeometry {
  return extrude(
    outlineShape([
      [-0.5, 0],
      [0.5, 0],
      [0.5, 1],
      [-0.5, 1],
    ]),
    depth,
  );
}

/** One unit leaf: one unit wide and one unit high, from y = 0 to 1. */
export function createUnitLeafGeometry(depth = FACE_DEPTH): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(-0.8, 0.35, -0.45, 0.8, 0, 1);
  shape.bezierCurveTo(0.45, 0.8, 0.8, 0.35, 0, 0);
  return extrude(shape, depth);
}

/** One unit maple leaf, centred at the origin. */
export function createUnitMapleLeafGeometry(depth = 0.022): THREE.BufferGeometry {
  const s = 1;
  const shape = new THREE.Shape();
  shape.moveTo(0, -s * 0.56);
  shape.lineTo(-s * 0.05, -s * 0.32);
  shape.lineTo(-s * 0.42, -s * 0.38);
  shape.lineTo(-s * 0.3, -s * 0.14);
  shape.lineTo(-s * 0.54, s * 0.04);
  shape.lineTo(-s * 0.24, s * 0.12);
  shape.lineTo(-s * 0.32, s * 0.42);
  shape.lineTo(-s * 0.1, s * 0.31);
  shape.lineTo(0, s * 0.56);
  shape.lineTo(s * 0.1, s * 0.31);
  shape.lineTo(s * 0.32, s * 0.42);
  shape.lineTo(s * 0.24, s * 0.12);
  shape.lineTo(s * 0.54, s * 0.04);
  shape.lineTo(s * 0.3, -s * 0.14);
  shape.lineTo(s * 0.42, -s * 0.38);
  shape.lineTo(s * 0.05, -s * 0.32);
  shape.closePath();
  return extrude(shape, depth);
}

/** One unit oak leaf, centred at the origin. */
export function createUnitOakLeafGeometry(depth = 0.022): THREE.BufferGeometry {
  const s = 1;
  const shape = new THREE.Shape();
  shape.moveTo(0, -s * 0.55);
  shape.quadraticCurveTo(-s * 0.26, -s * 0.42, -s * 0.18, -s * 0.22);
  shape.quadraticCurveTo(-s * 0.38, -s * 0.1, -s * 0.22, s * 0.06);
  shape.quadraticCurveTo(-s * 0.36, s * 0.22, -s * 0.16, s * 0.34);
  shape.quadraticCurveTo(-s * 0.14, s * 0.54, 0, s * 0.56);
  shape.quadraticCurveTo(s * 0.14, s * 0.54, s * 0.16, s * 0.34);
  shape.quadraticCurveTo(s * 0.36, s * 0.22, s * 0.22, s * 0.06);
  shape.quadraticCurveTo(s * 0.38, -s * 0.1, s * 0.18, -s * 0.22);
  shape.quadraticCurveTo(s * 0.26, -s * 0.42, 0, -s * 0.55);
  shape.closePath();
  return extrude(shape, depth);
}

/** One unit birch leaf, centred at the origin. */
export function createUnitBirchLeafGeometry(depth = 0.022): THREE.BufferGeometry {
  const s = 1;
  const shape = new THREE.Shape();
  shape.moveTo(0, -s * 0.46);
  shape.bezierCurveTo(-s * 0.36, -s * 0.26, -s * 0.32, s * 0.16, 0, s * 0.52);
  shape.bezierCurveTo(s * 0.32, s * 0.16, s * 0.36, -s * 0.26, 0, -s * 0.46);
  shape.closePath();
  return extrude(shape, depth);
}

export function shapeGeometry(shape: THREE.Shape, depth = FACE_DEPTH): THREE.BufferGeometry {
  return extrude(shape, depth, curveSegmentsForSize(shapeRadius(shape) * 2));
}

/** One unit star. The points reach one unit from the centre. */
export function createUnitStarGeometry(depth = FACE_DEPTH): THREE.BufferGeometry {
  const outline: Outline = Array.from({ length: 10 }, (_, i) => {
    const angle = Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 ? 0.45 : 1;
    return [Math.cos(angle) * r, Math.sin(angle) * r] as [number, number];
  });
  return extrude(outlineShape(outline), depth);
}

/** One ribbon per segment, merged, so a polyline stays a single part. */
export function strokeGeometry(points: Outline, width: number, depth = STROKE_DEPTH): THREE.BufferGeometry {
  const segments: THREE.BufferGeometry[] = [];
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i - 1];
    const [xx, yy] = points[i];
    const length = Math.hypot(xx - x, yy - y) || 1;
    const nx = ((-(yy - y) / length) * width) / 2;
    const ny = (((xx - x) / length) * width) / 2;
    segments.push(
      extrude(
        outlineShape([
          [x + nx, y + ny],
          [x - nx, y - ny],
          [xx - nx, yy - ny],
          [xx + nx, yy + ny],
        ]),
        depth,
      ),
    );
  }
  if (segments.length === 1) return segments[0];
  const merged = mergeGeometries(segments, false);
  for (const segment of segments) segment.dispose();
  return merged ?? segments[0];
}
