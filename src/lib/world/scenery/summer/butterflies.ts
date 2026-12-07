import type { CanvasAndAnimator } from '../../scene-context';
import { butterfly, butterflyWing } from './butterfly-motion';
import { shapeFrom } from '../../paper/paper-geometry';
import { stopX } from '../../route/route';

const FOREWING = shapeFrom(s => {
  s.moveTo(0, 0);
  s.bezierCurveTo(0.05, 0.14, -0.02, 0.29, -0.17, 0.31);
  s.quadraticCurveTo(-0.27, 0.3, -0.25, 0.19);
  s.bezierCurveTo(-0.21, 0.08, -0.1, 0.02, 0, -0.01);
  s.closePath();
});

const HINDWING = shapeFrom(s => {
  s.moveTo(0, 0);
  s.bezierCurveTo(-0.07, 0.09, -0.2, 0.15, -0.28, 0.11);
  s.quadraticCurveTo(-0.32, 0.05, -0.24, -0.04);
  s.bezierCurveTo(-0.15, -0.09, -0.06, -0.05, 0, -0.015);
  s.closePath();
});

const BODY = shapeFrom(s => {
  s.moveTo(0.08, 0.02);
  s.quadraticCurveTo(-0.05, 0.015, -0.2, -0.02);
  s.quadraticCurveTo(-0.21, -0.038, -0.18, -0.042);
  s.quadraticCurveTo(-0.04, -0.02, 0.08, -0.014);
  s.closePath();
});

interface ButterflySpec {
  stop: number;
  dx: number;
  y: number;
  z: number;
  size: number;
  fore: string;
  hind: string;
  spot: string;
}

const SPECS: ButterflySpec[] = [
  { stop: 4, dx: -4.0, y: 1.45, z: -1.9, size: 0.54, fore: '#f4cf5c', hind: '#e8b343', spot: '#fff5d1' },
  { stop: 4, dx: 3.4, y: 1.15, z: 0.58, size: 0.48, fore: '#e89060', hind: '#d9764a', spot: '#f9e3be' },
  { stop: 5, dx: -3.4, y: 1.5, z: 0.58, size: 0.5, fore: '#f6d86e', hind: '#e6bc4a', spot: '#fff7d8' },
  { stop: 5, dx: 3.9, y: 1.5, z: -1.95, size: 0.56, fore: '#e89060', hind: '#d9764a', spot: '#f9e3be' },
  { stop: 6, dx: -3.5, y: 1.45, z: 0.58, size: 0.54, fore: '#f4cf5c', hind: '#e8b343', spot: '#fff5d1' },
];

/** Builds the summer flights once, across all three story stops and both paper planes. */
export function addSummerButterflies(ctx: CanvasAndAnimator): void {
  for (const [index, spec] of SPECS.entries()) {
    const insect = ctx.detail('summer-butterfly', {
      x: stopX(spec.stop) + spec.dx,
      z: spec.z,
      scale: spec.size,
      y: spec.y,
    });

    // Every body layer is centred on z = 0 so both flight directions show the same details.
    insect.shape(BODY, '#534337', 0, 0, -0.012, undefined, 0.024);
    insect.oval(0.072, 0.062, '#624e3f', 0.085, 0.008, -0.016, undefined, 0.032);
    insect.oval(0.025, 0.025, '#2f2924', 0.105, 0.014, -0.02, undefined, 0.04);

    for (const side of [-1, 1]) {
      for (const pair of [-1, 1]) {
        const fore = pair > 0;
        const wing = insect.part(
          'summer-butterfly-wing',
          fore ? 0.045 : 0.015,
          fore ? 0.032 : 0.02,
          side * (fore ? 0.032 : 0.022),
          1,
          [0, 0, side * 0.08],
        );
        wing.group.userData.wingSide = side;
        wing.group.userData.wingPair = pair;
        wing.group.userData.butterfly = index;
        // One beat phase per insect, so the left and right wings move together.
        wing.group.userData.butterflyPhase = index * 1.7;

        wing.shape(fore ? FOREWING : HINDWING, fore ? spec.fore : spec.hind, 0, 0, -0.004, undefined, 0.008);
        wing.oval(
          fore ? 0.07 : 0.055,
          fore ? 0.055 : 0.045,
          spec.spot,
          fore ? -0.14 : -0.18,
          fore ? 0.19 : 0.05,
          -0.005,
          undefined,
          0.01,
        );
        ctx.animate(wing.group, butterflyWing);
      }
    }

    ctx.animate(insect.group, butterfly);
  }
}
