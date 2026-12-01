import type { PaperDetail } from '../../paper/paper-detail';
import type { SceneryContext } from '../../scene-context';
import { shapeFrom } from '../../paper/paper-geometry';
import { seeded } from '../../random';
import { SHRUB_SHADOW, SHRUB_GREEN, BERRY_RED } from '../../paper/paper-colors';

/** Broad paper cuts match the tree canopies and bake into one static mesh. */
export function addAutumnShrub(ctx: SceneryContext, x: number, z: number, seed: number, scale = 1): void {
  const rng = seeded(seed);
  const shrub = ctx.detail('autumn-berry-shrub', x, z, scale);
  shrub.group.scale.x *= 0.8 + rng() * 0.2;
  shrub.group.scale.y *= 0.76 + rng() * 0.24;
  shrub.group.updateMatrix();

  // Separate rounded cuts repeat the construction of the neighbouring trees.
  const lobes: Array<[number, number, number]> = [
    [-0.43, 0.68, 0.5],
    [-0.05, 0.82, 0.76],
    [0.44, 0.66, 0.56],
    [-0.3, 0.88, 0.45],
    [0.28, 0.86, 0.42],
  ];
  lobes.forEach(([centre, width, height], index) => {
    const h = height * (0.96 + rng() * 0.08);
    shrub.oval(
      width,
      h,
      index < 3 ? SHRUB_SHADOW : SHRUB_GREEN,
      centre + (rng() - 0.5) * 0.035,
      h * 0.5,
      index * 0.04,
      undefined,
      0.028,
    );
  });

  // A few flat red discs remain small accents on the broad foliage.
  for (const [x, y] of [
    [-0.36, 0.3],
    [0.29, 0.39],
  ]) {
    const cluster = shrub.child(x, y, 0.21, 0.9 + rng() * 0.15, [0, 0, (rng() - 0.5) * 0.4]);
    [
      [-0.035, 0.015],
      [0.029, 0.029],
      [0, -0.037],
    ].forEach(([dx, dy], index) => {
      cluster.oval(0.066, 0.066, BERRY_RED, dx, dy, index * 0.023, undefined, 0.014);
    });
  }
}

function addFern(detail: PaperDetail, x: number, height: number, spread: number): void {
  const fronds: Array<[number, number]> = [
    [-0.32 * spread, height * 0.7],
    [-0.14 * spread, height],
    [0.16 * spread, height * 0.88],
  ];
  fronds.forEach(([reach, top], index) => {
    detail.stroke(
      [
        [x, 0.015],
        [x + reach * 0.35, top * 0.58],
        [x + reach, top],
      ],
      '#7b8354',
      0.014,
      0.045,
    );
    for (let pair = 0; pair < 5; pair++) {
      const t = 0.3 + pair * 0.13;
      const px = x + reach * t * t;
      const py = top * t;
      const width = (1 - t) * 0.18 + 0.025;
      for (const side of [-1, 1]) {
        detail.cut(
          [
            [px, py - 0.025],
            [px + side * width, py + 0.045],
            [px + side * width * 0.6, py + 0.07],
            [px, py + 0.018],
          ],
          (pair + index) % 2 ? '#a1a36c' : '#8c9866',
          0,
          0,
          0.065 + index * 0.008,
          undefined,
          0.014,
        );
      }
    }
  });
}

/** Small groups of grass, fern fronds, and mushrooms share one static mesh. */
export function addAutumnFloor(ctx: SceneryContext, x: number, z: number, seed: number, scale = 1): void {
  const rng = seeded(seed);
  const floor = ctx.detail('autumn-forest-floor', x, z, scale);
  floor.group.scale.x *= 0.86 + rng() * 0.14;
  floor.group.scale.y *= 0.84 + rng() * 0.16;
  floor.group.updateMatrix();
  const variant = rng();
  const hasMushrooms = variant > 0.45;
  const hasFern = variant < 0.78;
  if (hasFern) addFern(floor, -0.2, 0.4 + rng() * 0.16, 0.82 + rng() * 0.34);

  const blades = 4 + Math.floor(rng() * 3);
  const grassX = hasFern ? 0.3 : -0.3;
  for (let blade = 0; blade < blades; blade++) {
    const gx = grassX + (blade - 2.5) * 0.036;
    const height = 0.2 + rng() * 0.3;
    const lean = (blade - 2.5) * 0.055;
    const grass = shapeFrom(s => {
      s.moveTo(gx - 0.014, 0);
      s.quadraticCurveTo(gx - 0.015, height * 0.6, gx + lean, height);
      s.quadraticCurveTo(gx + 0.03, height * 0.56, gx + 0.016, 0);
      s.closePath();
    });
    floor.shape(grass, blade % 2 ? '#bca168' : '#8f9866', 0, 0, 0.01 + blade * 0.008, undefined, 0.015);
    if (blade % 2 === 0) {
      floor.oval(0.038, 0.095, '#d3b87b', gx + lean, height - 0.015, 0.07, [0, 0, -lean * 2], 0.014);
    }
  }

  if (!hasMushrooms) return;
  const mushroomShift = hasFern ? 0 : 0.16;
  const mushrooms: Array<[number, number, number, string]> = [
    [-0.08 + mushroomShift, 0.015, 0.8 + rng() * 0.28, '#b27d53'],
    [0.14 + mushroomShift, 0, 0.55 + rng() * 0.28, '#cfaa68'],
  ];
  if (rng() > 0.55) mushrooms.push([-0.28 + mushroomShift, 0, 0.45 + rng() * 0.2, '#a36d50']);
  mushrooms.forEach(([mx, my, size, color], index) => {
    const stemHeight = 0.21 * size;
    const width = 0.29 * size;
    const lean = (rng() - 0.5) * 0.035;
    const stem = shapeFrom(s => {
      s.moveTo(-0.032 * size, 0);
      s.quadraticCurveTo(lean - 0.024 * size, stemHeight * 0.6, lean - 0.025 * size, stemHeight);
      s.lineTo(lean + 0.024 * size, stemHeight);
      s.quadraticCurveTo(lean + 0.024 * size, stemHeight * 0.45, 0.042 * size, 0);
      s.closePath();
    });
    const layer = 0.12 + index * 0.035;
    floor.shape(stem, '#ead8b7', mx, my, layer, undefined, 0.02);
    const cap = shapeFrom(s => {
      s.moveTo(-width * 0.5, 0);
      s.bezierCurveTo(-width * 0.42, width * 0.6, width * 0.32, width * 0.67, width * 0.5, 0);
      s.quadraticCurveTo(0, -width * 0.09, -width * 0.5, 0);
      s.closePath();
    });
    floor.oval(width, 0.04 * size, '#ead3a7', mx + lean, my + stemHeight, layer + 0.022, undefined, 0.018);
    floor.shape(cap, color, mx + lean, my + stemHeight + 0.009 * size, layer + 0.037, undefined, 0.025);
    floor.oval(
      0.058 * size,
      0.027 * size,
      '#dec08b',
      mx + lean - width * 0.15,
      my + stemHeight + width * 0.3,
      layer + 0.065,
      [0, 0, 0.35],
      0.008,
    );
  });
}
