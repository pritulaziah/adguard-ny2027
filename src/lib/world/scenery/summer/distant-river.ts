import * as THREE from 'three';
import { SUMMER_BRIDGE_X } from '../../route/summer-bridge';
import type { PaperCanvas, PaperSurface } from '../../scene-context';
import { FAR_RIDGE_Z, NEAR_RIDGE_Z, RIVER_FAR_Z, riverCenterX, riverYAtZ, sampleRiver } from './river-curve';

const RIVER_GROUP_Y = 0.28;
const RIBBON_STEPS = 88;
const BANK_OFFSET_Y = -0.006;
const VALLEY_OFFSET_Y = -0.015;

/** Builds a curved surface ribbon following the river centerline and valley slope. */
function buildRiverRibbon(margin: number, yOffset: number, steps = RIBBON_STEPS): THREE.BufferGeometry {
  const vertexCount = (steps + 1) * 2;
  const positions = new Float32Array(vertexCount * 3);
  const normals = new Float32Array(vertexCount * 3);
  const uvs = new Float32Array(vertexCount * 2);
  const indices: number[] = [];

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const sample = sampleRiver(t);
    const pad = margin * (0.4 + 0.6 * t);
    // Keep perpendicular stream width consistent across diagonal bends.
    const bendScale = Math.min(1.45, Math.hypot(1, sample.slope));
    const half = (sample.halfWidth + pad) * bendScale;
    const localY = sample.y - RIVER_GROUP_Y + yOffset;
    const left = i * 2;
    const right = left + 1;

    positions[left * 3] = sample.x - half;
    positions[left * 3 + 1] = localY;
    positions[left * 3 + 2] = sample.z;

    positions[right * 3] = sample.x + half;
    positions[right * 3 + 1] = localY;
    positions[right * 3 + 2] = sample.z;

    normals[left * 3 + 1] = 1;
    normals[right * 3 + 1] = 1;

    uvs[left * 2] = 0;
    uvs[left * 2 + 1] = t;
    uvs[right * 2] = 1;
    uvs[right * 2 + 1] = t;

    if (i < steps) {
      const nextLeft = left + 2;
      const nextRight = nextLeft + 1;
      indices.push(left, nextLeft, right, right, nextLeft, nextRight);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeBoundingSphere();
  return geometry;
}

/**
 * Builds a contoured valley floor strip between two Z depths. Its centre hugs
 * the stream and its outer flanks tuck beneath the flanking hills so no flat
 * horizon rectangle ever peeks above the ridge silhouettes.
 */
function buildValleyStrip(zStart: number, zEnd: number, halfWidth: number, steps = 16, cols = 6): THREE.BufferGeometry {
  const rowWidth = cols + 1;
  const vertexCount = (steps + 1) * rowWidth;
  const positions = new Float32Array(vertexCount * 3);
  const normals = new Float32Array(vertexCount * 3);
  const indices: number[] = [];

  for (let i = 0; i <= steps; i++) {
    const tz = i / steps;
    const z = zStart + (zEnd - zStart) * tz;
    const centerX = riverCenterX(z);
    const baseY = riverYAtZ(z) - RIVER_GROUP_Y + VALLEY_OFFSET_Y;

    for (let j = 0; j <= cols; j++) {
      const u = (j / cols) * 2 - 1;
      const idx = i * rowWidth + j;
      positions[idx * 3] = centerX + u * halfWidth;
      positions[idx * 3 + 1] = baseY - 0.14 * u * u;
      positions[idx * 3 + 2] = z;
      normals[idx * 3 + 1] = 1;

      if (i < steps && j < cols) {
        const next = idx + rowWidth;
        indices.push(idx, next, idx + 1, idx + 1, next, next + 1);
      }
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geometry.setIndex(indices);
  geometry.computeBoundingSphere();
  return geometry;
}

/**
 * A winding summer river that flows from the horizon behind the distant peaks
 * through a smooth valley in the near and far ridges and under the wooden bridge arch.
 */
export function addDistantRiver(ctx: PaperCanvas & Pick<PaperSurface, 'assets'>): void {
  const river = ctx.detail('summer-distant-river', { x: SUMMER_BRIDGE_X, z: 0, y: RIVER_GROUP_Y });

  // Contoured valley strips match the summer ridge tones and tuck cleanly under the flanking hills.
  river.raw(buildValleyStrip(RIVER_FAR_Z, FAR_RIDGE_Z, 3.6), '#8bb091');
  river.raw(buildValleyStrip(FAR_RIDGE_Z, NEAR_RIDGE_Z, 3.8), '#c4c788');

  // Curved bank ribbon hugs the water surface cleanly at every depth without z-fighting.
  river.raw(buildRiverRibbon(0.09, BANK_OFFSET_Y), '#b7ba7d');

  // Still paper layers share the grain texture and need one water draw call.
  const water = new THREE.Mesh(buildRiverRibbon(0, 0), ctx.assets.riverWater());
  water.name = 'summer-river-water-mesh';
  water.matrixAutoUpdate = false;
  water.updateMatrix();
  river.group.add(water);
}
