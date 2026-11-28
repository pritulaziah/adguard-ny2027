import * as THREE from 'three';
import { PaperBatch } from '../paper-batch';
import { curveSegmentsForSize } from '../paper-geometry';
import type { PaperAssets } from '../paper-assets';
import { stopX } from '../route';
import { seasonCenter } from '../seasons';
import type { SceneryContext } from '../scene-context';
import { addSkyClouds } from './clouds';
import { shapeFrom } from './palette';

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
  batch.add(new THREE.ExtrudeGeometry(crescent, { depth: 0.025, bevelEnabled: false, curveSegments: 18 }), '#efe6cb');
  addObject(assets, parent, 'paper-moon', batch, x, y, -8.1);
}

function addStar(assets: PaperAssets, parent: THREE.Object3D, x: number, y: number, radius: number): void {
  const batch = new PaperBatch();
  batch.add(assets.unitStar(0.02), '#f2e5be', { scale: [radius, radius, 1] });
  addObject(assets, parent, 'paper-star', batch, x, y, -8.15);
}

function addSun(assets: PaperAssets, parent: THREE.Object3D): void {
  const batch = new PaperBatch();
  // Warm golden paper sun framed cleanly inside the summer stop (clear of Spring, Autumn, and title).
  batch.add(assets.unitOval(0.02, curveSegmentsForSize(1.56)), '#dbe0ba', { scale: [1.56, 1.56, 1] });
  batch.add(assets.unitOval(0.02, curveSegmentsForSize(1.06)), '#fae19a', { z: 0.07, scale: [1.06, 1.06, 1] });
  addObject(assets, parent, 'paper-sun', batch, seasonCenter('summer') - 0.1, 8.65, -6.85);
}

/** Soft sky clouds, winter moons & stars, the summer sun, and distant birds. */
export function addSkyDetails(ctx: SceneryContext): void {
  addSkyClouds(ctx);

  addMoon(ctx.assets, ctx.group, -6.8, 8.9);
  addMoon(ctx.assets, ctx.group, stopX(7) + 10.8, 8.8);

  const starSpots: Array<[number, number, number]> = [
    [-9.2, 9.2, 0.14],
    [-1.8, 9.5, 0.12],
    [7.8, 9.2, 0.15],
    [12.5, 9.4, 0.11],
    [stopX(7) - 5.5, 9.1, 0.15],
    [stopX(7) + 1.8, 9.5, 0.13],
    [stopX(7) + 9.2, 8.9, 0.14],
  ];
  for (const [sx, sy, sr] of starSpots) addStar(ctx.assets, ctx.group, sx, sy, sr);

  addSun(ctx.assets, ctx.group);
}
