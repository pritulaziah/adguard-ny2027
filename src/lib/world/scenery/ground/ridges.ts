import * as THREE from 'three';
import { TRACK_LENGTH } from '../../route/route';
import { DISTANT_PEAKS_RAMP, FAR_RIDGE_RAMP, NEAR_RIDGE_RAMP, seasonCenter } from '../../route/seasons';
import type { PaperSurface, Parallax } from '../../scene-context';
import { FAR_RIDGE_Z, NEAR_RIDGE_Z, RIVER_FAR_RIDGE_X, RIVER_NEAR_RIDGE_X, riverYAtZ } from '../summer/river-curve';

const NEAR_RIDGE_Y_BASE = 0.1;
const FAR_RIDGE_Y_BASE = -0.08;
// Keep each ridge valley floor slightly under the rising stream surface so water passes cleanly.
const NEAR_VALLEY_WORLD_Y = riverYAtZ(NEAR_RIDGE_Z) - 0.04;
const FAR_VALLEY_WORLD_Y = riverYAtZ(FAR_RIDGE_Z) - 0.04;

/** Height of the near rolling hills, with a smooth valley opening for the summer river. */
export function nearRidgeHeight(x: number): number {
  const base = 0.62 + Math.sin(x * 0.32 + 1.8) * 0.2 + Math.cos(x * 0.73) * 0.1;
  const valley = Math.exp(-Math.pow((x - RIVER_NEAR_RIDGE_X) / 2.2, 2));
  return base * (1 - valley) + (NEAR_VALLEY_WORLD_Y - NEAR_RIDGE_Y_BASE) * valley;
}

/** Height of the far rolling hills. The ridge and its trees share this profile. */
export function farRidgeHeight(x: number): number {
  const base = 1.18 + Math.sin(x * 0.21 + 0.7) * 0.34 + Math.sin(x * 0.51) * 0.18;
  const valley = Math.exp(-Math.pow((x - RIVER_FAR_RIDGE_X) / 2.1, 2));
  return base * (1 - valley) + (FAR_VALLEY_WORLD_Y - FAR_RIDGE_Y_BASE) * valley;
}

function buildRidge(
  parent: THREE.Group,
  name: string,
  z: number,
  yBase: number,
  material: THREE.Material,
  heights: (x: number) => number,
): void {
  const startX = -38;
  const endX = TRACK_LENGTH + 38;
  const shape = new THREE.Shape();
  shape.moveTo(startX, -1.2);
  let x = startX;
  while (x < endX) {
    shape.lineTo(x, heights(x));
    // Sample the summer valley more finely so the river pass stays smooth.
    x += x >= 44 && x <= 62 ? 0.5 : 1.4;
  }
  shape.lineTo(endX, heights(endX));
  shape.lineTo(endX, -1.2);
  shape.closePath();
  const mesh = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.045, bevelEnabled: false }), material);
  mesh.name = name;
  mesh.position.set(0, yBase, z);
  parent.add(mesh);
}

/** Builds three staggered torn-paper mountain and hill planes. */
export function addPanoramaRidges(ctx: PaperSurface & Parallax): void {
  // Plane 2: distant alpine & coastal mountain range (slow 0.45x parallax).
  buildRidge(
    ctx.group,
    'torn-paper-distant-peaks',
    -7.6,
    -0.25,
    ctx.assets.seasonal(DISTANT_PEAKS_RAMP, {
      grainStrength: 0.055,
      grainScale: 0.4,
      cameraX: ctx.cameraX,
      colorSpread: 0.55,
    }),
    x => {
      const wave = 2.05 + Math.sin(x * 0.14 + 0.3) * 0.72 + Math.sin(x * 0.31 + 1.4) * 0.44 + Math.cos(x * 0.53) * 0.18;
      // Gently lower the far hills behind the summer valley so the meadow sky feels wide and open.
      const valleyDip = Math.exp(-Math.pow((x - seasonCenter('summer')) / 9.5, 2)) * 0.45;
      return Math.max(1.2, wave - valleyDip);
    },
  );

  // Plane 3: far rolling hills (0.54x parallax).
  buildRidge(
    ctx.group,
    'torn-paper-far-ridge',
    -5.2,
    FAR_RIDGE_Y_BASE,
    ctx.assets.seasonal(FAR_RIDGE_RAMP, {
      grainStrength: 0.065,
      grainScale: 0.48,
      cameraX: ctx.cameraX,
      colorSpread: 0.7,
    }),
    farRidgeHeight,
  );

  // Plane 4: near rolling hills framing the back of the stage (0.66x parallax).
  buildRidge(
    ctx.group,
    'torn-paper-near-ridge',
    -3.1,
    NEAR_RIDGE_Y_BASE,
    ctx.assets.seasonal(NEAR_RIDGE_RAMP, {
      grainStrength: 0.075,
      grainScale: 0.54,
      cameraX: ctx.cameraX,
      colorSpread: 0.85,
    }),
    nearRidgeHeight,
  );
}
