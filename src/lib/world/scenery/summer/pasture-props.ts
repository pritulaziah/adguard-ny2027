import type { PaperNode } from '../../paper/paper-node';
import { CREAM, GOLD } from '../../paper/paper-colors';
import { shapeFrom } from '../../paper/paper-geometry';
import { seeded } from '../../random';
import type { PaperCanvas } from '../../scene-context';

/** Paints a small multi-petal paper blossom onto any parent node. */
function paintBloom(
  target: PaperNode,
  x: number,
  y: number,
  z: number,
  petalColor: string,
  centerColor: string,
  radius = 0.052,
): void {
  for (let p = 0; p < 5; p++) {
    const a = (p / 5) * Math.PI * 2;
    target.oval(
      radius * 1.3,
      radius * 1.85,
      petalColor,
      x + Math.cos(a) * radius,
      y + Math.sin(a) * radius,
      z,
      [0, 0, a - Math.PI / 2],
      0.012,
    );
  }
  target.oval(radius, radius, centerColor, x, y, z + 0.014, undefined, 0.012);
}

/** Paints grass tufts and mixed summer flowers (daisies, poppies, cornflowers, lavender). */
function paintWildflowers(target: PaperNode, seedVal: number, span: number, baseZ: number): void {
  const rng = seeded(seedVal);
  for (let g = 0; g < 6; g++) {
    const gx = (rng() - 0.5) * span;
    const gh = 0.24 + rng() * 0.22;
    const lean = (rng() - 0.5) * 0.16;
    target.cut(
      [
        [gx - 0.022, 0],
        [gx + lean, gh],
        [gx + 0.022, 0],
      ],
      g % 2 ? '#9db35f' : '#829c56',
      0,
      0,
      baseZ + g * 0.004,
      undefined,
      0.014,
    );
  }

  const blooms: Array<[string, string]> = [
    ['#dc6551', '#48382f'],
    [CREAM, GOLD],
    ['#7598bd', '#e9c86a'],
    ['#f3c74d', '#5d4230'],
  ];
  for (let i = 0; i < 3; i++) {
    const fx = ((i - 1) * span) / 3 + (rng() - 0.5) * 0.14;
    const fh = 0.32 + rng() * 0.26;
    const fz = baseZ + 0.03 + i * 0.026;
    target.rect(0.022, fh, '#6f8e54', fx, 0, fz, undefined, 0.014);
    if (i === 1 && rng() > 0.45) {
      // Soft violet lavender spike.
      for (let b = 0; b < 4; b++) {
        target.oval(
          0.068,
          0.088,
          b % 2 ? '#9b83b5' : '#856da1',
          fx,
          fh - 0.04 + b * 0.055,
          fz + 0.016,
          undefined,
          0.012,
        );
      }
    } else {
      const [petal, center] = blooms[Math.floor(rng() * blooms.length)];
      paintBloom(target, fx, fh, fz + 0.016, petal, center, 0.05 + rng() * 0.012);
    }
  }
}

/** Low sunlit summer wildflower bed with poppies, daisies, cornflowers, and lavender. */
export function addSummerWildflowerBed(ctx: PaperCanvas, x: number, z: number, seedVal: number): void {
  const bed = ctx.detail('summer-wildflower-bed', { x, z });
  paintWildflowers(bed, seedVal, 0.72, 0);
}

/** Rustic three-post wooden fence fronted by a lush summer wildflower patch. */
export function addSummerFlowerFence(ctx: PaperCanvas, x: number, z: number, seedVal: number): void {
  const prop = ctx.detail('summer-flower-fence', { x, z });
  const span = 2.0;

  for (const [ry, col] of [
    [0.26, '#a5845c'],
    [0.54, '#b59469'],
  ] as const) {
    prop.rect(span + 0.16, 0.068, col, 0, ry, -0.026, undefined, 0.022);
  }
  for (let i = 0; i < 3; i++) {
    const px = -span / 2 + i * (span / 2);
    const tilt = (i - 1) * 0.028;
    prop.rect(0.088, 0.76 + (i % 2) * 0.05, i % 2 ? '#8f6f4b' : '#9c7b55', px, 0, 0, [0, 0, tilt], 0.028);
  }

  const flowers = prop.child(0.08, 0, 0.036);
  paintWildflowers(flowers, seedVal, 1.35, 0);
}

/**
 * Sage-green paper watering can. It stands on the near lawn beside a flower
 * bed, where the camera sees it whole: the bench spot at the bridge start put
 * it behind the railing and the posts.
 */
export function addSummerWateringCan(ctx: PaperCanvas, x: number, z: number, scale = 1): void {
  const can = ctx.detail('summer-watering-can', { x, z, scale });
  can.rect(0.24, 0.24, '#74947e', 0, 0, 0, undefined, 0.024);
  can.rect(0.26, 0.04, '#5d7c67', 0, 0.22, 0.026, undefined, 0.014);
  can.rect(0.2, 0.042, '#74947e', 0.15, 0.12, 0.004, [0, 0, 0.58], 0.018);
  can.oval(0.08, 0.095, '#89a892', 0.24, 0.22, 0.024, [0, 0, 0.58], 0.016);
  const handle = shapeFrom(s => {
    s.moveTo(-0.11, 0.2);
    s.bezierCurveTo(-0.23, 0.22, -0.23, 0.04, -0.11, 0.05);
    s.lineTo(-0.11, 0.09);
    s.bezierCurveTo(-0.18, 0.08, -0.18, 0.18, -0.11, 0.17);
    s.closePath();
  });
  can.shape(handle, '#5d7c67', 0, 0, -0.02, undefined, 0.018);
}

/** Slatted timber garden bench facing the summer road. */
export function addSummerGardenBench(ctx: PaperCanvas, x: number, z: number): void {
  const bench = ctx.detail('summer-garden-bench', { x, z });
  bench.oval(1.62, 0.24, '#9e8f5e', 0, 0.015, -0.02, [-Math.PI / 2, 0, 0], 0.012);

  // Back wooden legs and slatted backrest.
  for (const lx of [-0.56, 0.56]) {
    bench.rect(0.08, 0.74, '#7d5e41', lx, 0, -0.026, undefined, 0.022);
  }
  bench.rect(1.38, 0.12, '#b38959', 0, 0.6, 0, undefined, 0.022);
  bench.rect(1.38, 0.12, '#a37b4e', 0, 0.44, 0, undefined, 0.022);

  // Seat plank and front legs.
  bench.rect(1.44, 0.09, '#c29968', 0, 0.3, 0.024, undefined, 0.024);
  for (const lx of [-0.58, 0.58]) {
    bench.rect(0.08, 0.34, '#8d6c4b', lx, 0, 0.05, undefined, 0.02);
  }
}

/** Short split-rail fence and a rolled golden hay bale in one static pasture corner. */
export function addSummerPastureCorner(ctx: PaperCanvas, x: number, z: number): void {
  const corner = ctx.detail('summer-pasture-corner', { x, z });
  const span = 1.45;

  for (const [ry, col] of [
    [0.26, '#a5845c'],
    [0.54, '#b59469'],
  ] as const) {
    corner.rect(span + 0.14, 0.068, col, 0.05, ry, -0.068, undefined, 0.02);
  }
  for (let i = 0; i < 3; i++) {
    const px = 0.05 - span / 2 + i * (span / 2);
    corner.rect(0.088, 0.74 + (i % 2) * 0.05, i % 2 ? '#8f6f4b' : '#9c7b55', px, 0, -0.046, undefined, 0.024);
  }

  // Rolled sunlit hay bale resting in front of the fence.
  const bale = corner.child(0.32, 0, 0, 0.88);
  bale.oval(1.12, 0.22, '#9e8f5e', 0, 0.02, -0.02, [-Math.PI / 2, 0, 0], 0.012);
  bale.oval(0.94, 0.9, '#c49d4d', -0.07, 0.46, -0.018, undefined, 0.044);
  bale.oval(0.92, 0.88, '#dfc06e', 0.03, 0.46, 0.028, undefined, 0.04);
  bale.oval(0.64, 0.62, '#cfa957', 0.04, 0.46, 0.07, undefined, 0.016);
  bale.oval(0.38, 0.36, '#e7cb7b', 0.04, 0.46, 0.088, undefined, 0.014);
  bale.rect(0.03, 0.82, '#926b39', -0.2, 0.06, 0.104, [0, 0, 0.14], 0.012);
  bale.rect(0.03, 0.82, '#926b39', 0.24, 0.06, 0.104, [0, 0, -0.14], 0.012);
}

/** Wooden country wheelbarrow brimming with sunflowers, poppies, and summer blooms. */
export function addSummerFlowerBarrow(ctx: PaperCanvas, x: number, z: number): void {
  const barrow = ctx.detail('summer-flower-barrow', { x, z });
  barrow.oval(1.42, 0.24, '#9e8f5e', 0, 0.015, -0.02, [-Math.PI / 2, 0, 0], 0.012);

  // Far handle and support leg behind the wooden tray.
  barrow.rect(0.065, 0.34, '#7d5c3f', 0.32, 0, -0.034, [0, 0, 0.16], 0.02);
  barrow.rect(0.72, 0.055, '#8c6a49', 0.38, 0.34, -0.034, [0, 0, 0.12], 0.02);

  // Flower bouquet heaped inside the tray before the front panel is laid over.
  const flowers = barrow.child(-0.04, 0.42, -0.012);
  for (const [fx, fy, col] of [
    [-0.26, 0.12, '#7d9b58'],
    [0.02, 0.16, '#8da863'],
    [0.24, 0.12, '#6f8e54'],
  ] as const) {
    flowers.oval(0.32, 0.22, col, fx, fy, 0, undefined, 0.018);
  }
  paintBloom(flowers, -0.22, 0.28, 0.02, '#f3c74d', '#5d4230', 0.072);
  paintBloom(flowers, 0.04, 0.34, 0.02, '#dc6551', '#48382f', 0.064);
  paintBloom(flowers, 0.24, 0.26, 0.02, CREAM, GOLD, 0.058);
  paintBloom(flowers, -0.08, 0.18, 0.046, '#9b83b5', GOLD, 0.05);

  // Slanted wooden wheelbarrow tray and front rim.
  const tray = shapeFrom(s => {
    s.moveTo(-0.46, 0.56);
    s.lineTo(0.38, 0.52);
    s.lineTo(0.28, 0.24);
    s.lineTo(-0.34, 0.26);
    s.closePath();
  });
  barrow.shape(tray, '#b08355', 0, 0, 0.05, undefined, 0.028);
  barrow.rect(0.88, 0.055, '#c49767', -0.04, 0.53, 0.08, [0, 0, -0.04], 0.016);

  // Front leg, handle shaft, and spoked wooden front wheel.
  barrow.rect(0.065, 0.3, '#8f6c4a', 0.24, 0, 0.08, [0, 0, 0.14], 0.02);
  barrow.rect(0.68, 0.055, '#9d7954', 0.44, 0.36, 0.08, [0, 0, 0.12], 0.02);
  barrow.oval(0.36, 0.36, '#6e523a', -0.46, 0.2, 0.08, undefined, 0.024);
  barrow.oval(0.24, 0.24, '#c49a6c', -0.46, 0.2, 0.106, undefined, 0.014);
  barrow.oval(0.08, 0.08, '#5a4330', -0.46, 0.2, 0.122, undefined, 0.012);
}
