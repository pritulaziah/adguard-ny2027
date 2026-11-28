import * as THREE from 'three';
import { paint } from './paper-geometry';
import type { PaperAssets } from './paper-assets';

/**
 * A paper mesh that shares the world's single sheet material. The colour, and
 * the edge of the folded paper, ride in the vertex colors, so no per-colour
 * material is created and the renderer compiles one shader for all of them.
 */
export function carded(
  assets: PaperAssets,
  geometry: THREE.BufferGeometry,
  color: THREE.ColorRepresentation,
  side?: THREE.ColorRepresentation,
): THREE.Mesh {
  paint(geometry, color, geometry.groups.length === 2 ? 1 : undefined, side);
  return new THREE.Mesh(geometry, assets.sheet());
}
