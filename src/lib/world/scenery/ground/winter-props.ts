import { SNOW } from '../../paper/paper-colors';
import { shapeFrom } from '../../paper/paper-geometry';
import type { PaperCanvas } from '../../scene-context';

/** Cozy snow-capped pine stump resting beside the winter firs. */
export function addWinterSnowStump(ctx: PaperCanvas, x: number, z: number): void {
  const prop = ctx.detail('winter-snow-stump', { x, z });
  prop.oval(0.76, 0.22, '#99a8b3', 0, 0.015, -0.02, [-Math.PI / 2, 0, 0], 0.012);

  const stump = shapeFrom(s => {
    s.moveTo(-0.28, 0.02);
    s.quadraticCurveTo(-0.22, 0.22, -0.2, 0.44);
    s.lineTo(0.2, 0.44);
    s.quadraticCurveTo(0.22, 0.22, 0.28, 0.02);
    s.closePath();
  });
  prop.shape(stump, '#7c5c43', 0, 0, 0, undefined, 0.044);
  prop.rect(0.05, 0.34, '#654935', -0.09, 0.05, 0.046, undefined, 0.014);
  prop.rect(0.04, 0.3, '#8e6b4f', 0.08, 0.06, 0.046, undefined, 0.014);
  prop.oval(0.42, 0.1, '#d8be9a', 0, 0.44, 0.046, undefined, 0.018);

  const cap = shapeFrom(s => {
    s.moveTo(-0.23, 0.44);
    s.bezierCurveTo(-0.18, 0.58, 0.06, 0.62, 0.22, 0.46);
    s.quadraticCurveTo(0.06, 0.41, -0.23, 0.44);
    s.closePath();
  });
  prop.shape(cap, SNOW, 0, 0, 0.066, undefined, 0.02);
}
