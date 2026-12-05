import type { PaperNode } from '../../paper/paper-node';
import { BERRY_RED, BLUSH, GOLD, INK } from '../../paper/paper-colors';
import { shapeFrom } from '../../paper/paper-geometry';
import type { PaperCanvas } from '../../scene-context';

/** Paints one layered ribbed paper pumpkin with a curved woody stem. */
function paintPumpkin(
  target: PaperNode,
  x: number,
  y: number,
  z: number,
  width: number,
  height: number,
  bodyColor: string,
  ribColor: string,
): void {
  const g = target.child(x, y, z);
  const stem = shapeFrom(s => {
    s.moveTo(-width * 0.07, height * 0.82);
    s.quadraticCurveTo(-width * 0.05, height * 1.15, width * 0.1, height * 1.18);
    s.lineTo(width * 0.14, height * 1.08);
    s.quadraticCurveTo(width * 0.04, height * 1.04, width * 0.06, height * 0.82);
    s.closePath();
  });
  g.shape(stem, '#5c6e46', 0, 0, -0.02, undefined, 0.018);

  // Back side lobes, middle body, and raised front central rib.
  g.oval(width * 0.62, height * 0.94, ribColor, -width * 0.24, height * 0.46, 0, undefined, 0.028);
  g.oval(width * 0.62, height * 0.94, ribColor, width * 0.24, height * 0.46, 0, undefined, 0.028);
  g.oval(width * 0.64, height, bodyColor, 0, height * 0.48, 0.03, undefined, 0.024);
  g.oval(width * 0.34, height * 0.98, ribColor, 0, height * 0.48, 0.056, undefined, 0.014);
}

/** Cozy pair of warm orange and golden-amber ribbed pumpkins with curled green vine. */
export function addAutumnPumpkinPatch(ctx: PaperCanvas, x: number, z: number, scale = 1): void {
  const patch = ctx.detail('autumn-pumpkin-patch', { x, z, scale });
  patch.oval(1.06, 0.24, '#876d5d', 0, 0.015, -0.02, [-Math.PI / 2, 0, 0], 0.012);

  // Subtle curled green vine tucked behind the pumpkins.
  patch.stroke(
    [
      [-0.42, 0.06],
      [-0.14, 0.14],
      [0.14, 0.08],
      [0.42, 0.14],
    ],
    '#66784c',
    0.02,
    -0.016,
  );
  paintPumpkin(patch, -0.18, 0.01, 0, 0.56, 0.44, '#d6743c', '#c26130');
  paintPumpkin(patch, 0.24, 0.01, 0.072, 0.44, 0.36, '#e09d49', '#cc8636');
}

/** Paper-craft autumn harvest scarecrow with patchwork tunic, straw tufts, and wide hat. */
export function addAutumnScarecrow(ctx: PaperCanvas, x: number, z: number): void {
  const crow = ctx.detail('autumn-scarecrow', { x, z, scale: 0.9 });
  crow.oval(0.96, 0.24, '#876d5d', 0, 0.015, -0.02, [-Math.PI / 2, 0, 0], 0.012);

  // Weathered timber post and horizontal crossbar.
  crow.rect(0.1, 1.56, '#7a5a40', 0, 0, -0.032, undefined, 0.028);
  crow.rect(1.42, 0.085, '#866549', 0, 1.06, -0.028, [0, 0, -0.04], 0.024);

  // Straw tufts poking from sleeves, collar, and tunic hem.
  for (const [sx, sy, rot] of [
    [-0.68, 1.08, 0.28],
    [-0.7, 1.02, -0.22],
    [0.68, 1.04, -0.28],
    [0.7, 0.98, 0.22],
    [-0.2, 0.48, 0.18],
    [0.02, 0.46, -0.08],
    [0.2, 0.48, -0.2],
  ]) {
    crow.rect(0.19, 0.04, '#dfc06e', sx, sy, -0.002, [0, 0, rot], 0.016);
  }

  // Patchwork ochre tunic and wide floppy sleeves.
  crow.rect(1.16, 0.24, '#c77f45', 0, 0.98, 0.016, [0, 0, -0.04], 0.024);
  const tunic = shapeFrom(s => {
    s.moveTo(-0.24, 1.2);
    s.lineTo(0.24, 1.2);
    s.lineTo(0.32, 0.52);
    s.lineTo(-0.32, 0.52);
    s.closePath();
  });
  crow.shape(tunic, '#cf884d', 0, 0, 0.042, undefined, 0.028);

  // Stitched fabric patches and twine belt across the tunic.
  crow.rect(0.18, 0.16, '#848f60', -0.11, 0.62, 0.072, [0, 0, 0.08], 0.014);
  crow.rect(0.16, 0.15, '#e5d2ad', 0.11, 0.92, 0.072, [0, 0, -0.07], 0.014);
  crow.rect(0.56, 0.055, '#8c6943', 0, 0.82, 0.088, undefined, 0.014);

  // Burlap sack head with button eyes, triangle patch nose, blush, and smile.
  crow.oval(0.42, 0.44, '#e2cfb0', 0, 1.4, 0.072, undefined, 0.032);
  crow.oval(0.06, 0.06, INK, -0.085, 1.44, 0.106, undefined, 0.012);
  crow.oval(0.06, 0.06, INK, 0.085, 1.44, 0.106, undefined, 0.012);
  crow.oval(0.07, 0.042, BLUSH, -0.14, 1.36, 0.106, undefined, 0.012);
  crow.oval(0.07, 0.042, BLUSH, 0.14, 1.36, 0.106, undefined, 0.012);
  crow.cut(
    [
      [-0.04, 1.35],
      [0.04, 1.35],
      [0, 1.42],
    ],
    '#c4693f',
    0,
    0,
    0.106,
    undefined,
    0.014,
  );
  crow.stroke(
    [
      [-0.08, 1.3],
      [0, 1.26],
      [0.08, 1.3],
    ],
    INK,
    0.01,
    0.108,
  );

  // Wide-brimmed weathered straw hat with a crimson maple leaf tucked in.
  const hat = crow.child(0.02, 1.56, 0.108, 1, [0, 0, -0.08]);
  hat.oval(0.76, 0.14, '#8b6444', 0, 0.02, 0, undefined, 0.02);
  const crown = shapeFrom(s => {
    s.moveTo(-0.22, 0.04);
    s.quadraticCurveTo(-0.18, 0.36, 0.04, 0.42);
    s.quadraticCurveTo(0.24, 0.32, 0.22, 0.04);
    s.closePath();
  });
  hat.shape(crown, '#9b714d', 0, 0, 0.022, undefined, 0.022);
  hat.rect(0.44, 0.055, '#5d4330', 0, 0.05, 0.046, undefined, 0.014);

  // Tiny friendly blackbird perched on the left sleeve.
  const bird = crow.child(-0.5, 1.23, 0.044);
  bird.oval(0.16, 0.11, INK, 0, 0.04, 0, undefined, 0.018);
  bird.oval(0.1, 0.1, INK, 0.06, 0.11, 0.02, undefined, 0.018);
  bird.cut(
    [
      [0.1, 0.13],
      [0.18, 0.11],
      [0.1, 0.09],
    ],
    GOLD,
    0,
    0,
    0.022,
    undefined,
    0.012,
  );
}

/** Slatted wooden harvest crate filled with layered apples beside a ribbed pumpkin. */
export function addAutumnHarvestCrate(ctx: PaperCanvas, x: number, z: number): void {
  const prop = ctx.detail('autumn-harvest-crate', { x, z });
  prop.oval(1.32, 0.24, '#876d5d', 0, 0.015, -0.02, [-Math.PI / 2, 0, 0], 0.012);

  // Apples split across separate depth bands behind the crate slats to avoid overlap flicker.
  for (const [ax, ay, az, col] of [
    [-0.37, 0.65, -0.05, '#c86048'],
    [-0.19, 0.66, -0.05, BERRY_RED],
    [-0.44, 0.56, -0.026, BERRY_RED],
    [-0.12, 0.56, -0.026, '#bf5943'],
    [-0.28, 0.58, -0.002, '#d99846'],
  ] as const) {
    prop.rect(0.018, 0.055, '#6b4d35', ax, ay + 0.055, az - 0.008, [0, 0, 0.14], 0.006);
    prop.oval(0.15, 0.14, col, ax, ay, az, undefined, 0.014);
  }
  prop.leaf(0.065, 0.11, '#6f844e', -0.15, 0.74, -0.062, [0, 0, -0.6]);

  // Slatted wooden harvest crate on the left.
  const crate = prop.child(-0.28, 0.01, 0.016);
  crate.rect(0.72, 0.52, '#7d5c3e', 0, 0, 0, undefined, 0.02);
  for (const sy of [0.06, 0.22, 0.38]) {
    crate.rect(0.76, 0.11, '#a98055', 0, sy, 0.022, undefined, 0.018);
  }
  for (const sx of [-0.33, 0.33]) {
    crate.rect(0.085, 0.54, '#8e6844', sx, 0, 0.042, undefined, 0.016);
  }

  // Single warm ribbed pumpkin tucked beside the crate.
  paintPumpkin(prop, 0.34, 0.01, 0.02, 0.48, 0.39, '#d6743c', '#c26130');
}
