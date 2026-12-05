import { BERRY_RED, SNOW } from '../../paper/paper-colors';
import { shapeFrom } from '../../paper/paper-geometry';
import type { PaperCanvas } from '../../scene-context';

/** Snowy wooden sled with curved steel runners and a soft snow drift on the seat. */
export function addWinterSled(ctx: PaperCanvas, x: number, z: number): void {
  const sled = ctx.detail('winter-sled', { x, z });
  sled.oval(1.22, 0.22, '#99a8b3', 0, 0.015, -0.02, [-Math.PI / 2, 0, 0], 0.012);

  // Curved steel-grey runners and timber support struts.
  const runner = shapeFrom(s => {
    s.moveTo(-0.56, 0.04);
    s.lineTo(0.42, 0.04);
    s.quadraticCurveTo(0.62, 0.06, 0.64, 0.24);
    s.quadraticCurveTo(0.62, 0.3, 0.56, 0.28);
    s.quadraticCurveTo(0.55, 0.12, 0.4, 0.1);
    s.lineTo(-0.56, 0.1);
    s.closePath();
  });
  sled.shape(runner, '#687682', 0, 0, -0.026, undefined, 0.016);
  sled.shape(runner, '#83919c', 0, 0, 0.024, undefined, 0.016);

  for (const sx of [-0.34, 0.22]) {
    sled.rect(0.055, 0.19, '#8b6344', sx, 0.09, 0.002, undefined, 0.02);
  }

  // Timber seat plank with crimson side trim and a soft snow cap.
  sled.rect(0.96, 0.075, '#a87a52', -0.06, 0.26, 0.042, undefined, 0.024);
  sled.rect(0.96, 0.026, BERRY_RED, -0.06, 0.26, 0.068, undefined, 0.012);
  const snowCap = shapeFrom(s => {
    s.moveTo(-0.46, 0.33);
    s.quadraticCurveTo(-0.22, 0.43, 0.02, 0.38);
    s.quadraticCurveTo(0.24, 0.44, 0.38, 0.33);
    s.closePath();
  });
  sled.shape(snowCap, SNOW, 0, 0, 0.068, undefined, 0.018);
}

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
