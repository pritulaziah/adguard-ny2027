import * as THREE from 'three';
import { PaperBatch } from '../../paper/paper-batch';
import { curveSegmentsForSize, shapeFrom, shapeGeometry } from '../../paper/paper-geometry';
import type { PaperAssets } from '../../paper/paper-assets';
import { stopX } from '../../route/route';
import { seasonCenter } from '../../route/seasons';
import type { CanvasAndAnimator, PaperSurface } from '../../scene-context';
import { addSkyClouds } from './clouds';

const MOON_Z = -8.1;
const SUN_Z = -6.85;

function addObject(
  assets: PaperAssets,
  parent: THREE.Object3D,
  name: string,
  batch: PaperBatch,
  x: number,
  y: number,
  z: number,
): void {
  const geometry = batch.build();
  if (!geometry) return;
  const object = new THREE.Group();
  object.name = name;
  object.position.set(x, y, z);
  const mesh = new THREE.Mesh(geometry, assets.sheet());
  mesh.name = `${name}-mesh`;
  object.add(mesh);
  parent.add(object);
}

function addMoon(assets: PaperAssets, parent: THREE.Object3D, x: number, y: number): void {
  const batch = new PaperBatch();
  // Winter crescent moons built cleanly from two matching Bezier arcs (no horn pinch).
  const crescent = shapeFrom(s => {
    s.moveTo(0.26, 0.62);
    s.bezierCurveTo(-0.46, 0.66, -0.78, 0.08, -0.5, -0.44);
    s.bezierCurveTo(-0.26, -0.82, 0.28, -0.72, 0.44, -0.42);
    s.bezierCurveTo(0.06, -0.5, -0.24, -0.26, -0.24, 0.08);
    s.bezierCurveTo(-0.24, 0.4, -0.02, 0.56, 0.26, 0.62);
    s.closePath();
  });
  batch.add(shapeGeometry(crescent, 0.025), '#efe6cb');
  addObject(assets, parent, 'paper-moon', batch, x, y, MOON_Z);
}

function addStar(assets: PaperAssets, parent: THREE.Object3D, x: number, y: number, radius: number): void {
  const batch = new PaperBatch();
  batch.add(assets.unitStar(0.02), '#f2e5be', { scale: [radius, radius, 1] });
  addObject(assets, parent, 'paper-star', batch, x, y, -8.15);
}

function addSun(assets: PaperAssets, parent: THREE.Object3D, x: number): void {
  const batch = new PaperBatch();
  // Warm golden paper sun framed cleanly inside the summer stop (clear of Spring, Autumn, and title).
  batch.add(assets.unitOval(0.02, curveSegmentsForSize(1.56)), '#dbe0ba', { scale: [1.56, 1.56, 1] });
  batch.add(assets.unitOval(0.02, curveSegmentsForSize(1.06)), '#fae19a', { z: 0.07, scale: [1.06, 1.06, 1] });
  addObject(assets, parent, 'paper-sun', batch, x, 8.65, SUN_Z);
}

/** Soft sky clouds, winter moons & stars, the summer sun, and distant birds. */
export function addSkyDetails(ctx: PaperSurface & CanvasAndAnimator): THREE.Group {
  // One group holds every sky object, so a tall frame can move the sky as a whole.
  const sky = new THREE.Group();
  sky.name = 'sky-decor';
  ctx.group.add(sky);

  const firstMoon = { x: -6.8, y: 8.9 };
  const lastMoon = { x: stopX(10) + 10.8, y: 8.8 };
  const sunX = seasonCenter('summer') - 0.1;
  addSkyClouds(
    ctx,
    [
      { index: 0, ...firstMoon, z: MOON_Z, period: 72, phase: 0 },
      { index: 7, x: sunX, y: 8.65, z: SUN_Z, period: 84, phase: 1.6 },
      { index: 14, ...lastMoon, z: MOON_Z, period: 78, phase: 3.2 },
    ],
    sky,
  );

  addMoon(ctx.assets, sky, firstMoon.x, firstMoon.y);
  addMoon(ctx.assets, sky, lastMoon.x, lastMoon.y);

  const starSpots: Array<[number, number, number]> = [
    [-9.2, 9.2, 0.14],
    [-1.8, 9.5, 0.12],
    [7.8, 9.2, 0.15],
    [12.5, 9.4, 0.11],
    [stopX(10) - 5.5, 9.1, 0.15],
    [stopX(10) + 1.8, 9.5, 0.13],
    [stopX(10) + 9.2, 8.9, 0.14],
  ];
  for (const [sx, sy, sr] of starSpots) addStar(ctx.assets, sky, sx, sy, sr);

  addSun(ctx.assets, sky, sunX);
  return sky;
}
