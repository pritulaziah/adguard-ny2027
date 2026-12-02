import type { AnimalBuilderContext } from '../shared';
import { PaperAnimal } from '../paper-animal';
import { bunnyFold } from '../motions/bunny-motion';
import { still } from '../../part-motion';
import { BLUSH, INK } from '../../paper/paper-colors';

/** Plump seated storybook bunny with one upright ear, one tilted ear, and cotton tail. */
export class Bunny extends PaperAnimal {
  private constructor(ctx: AnimalBuilderContext, x: number, z = -0.98) {
    super(ctx, 'paper-bunny', x, z, 0.96);
  }

  static create(ctx: AnimalBuilderContext, x: number, z = -0.98): Bunny {
    return new Bunny(ctx, x, z).init();
  }

  protected paint(): void {
    const bunny = this.canvas;
    this.shadow(0.86, 0.26, '#876d5d');

    // Fluffy cotton-puff tail behind the seated haunch.
    bunny.oval(0.24, 0.24, '#faf4e6', 0.34, 0.24, -0.045, undefined, 0.038);
    bunny.oval(0.14, 0.14, '#ffffff', 0.39, 0.29, -0.018, undefined, 0.02);

    // Plump seated rabbit body facing slightly left toward the scene center.
    const body = this.shape(s => {
      s.moveTo(-0.28, 0.1);
      s.bezierCurveTo(-0.34, 0.36, -0.22, 0.68, -0.02, 0.72);
      s.bezierCurveTo(0.22, 0.72, 0.36, 0.44, 0.34, 0.14);
      s.quadraticCurveTo(0.04, 0.03, -0.28, 0.1);
      s.closePath();
    });
    bunny.shape(body, '#ddd0bc', 0, 0, 0, undefined, 0.044);

    // Rounded curled hind leg haunch and creamy belly patch.
    bunny.oval(0.32, 0.34, '#cfc1ac', 0.13, 0.24, 0.038, undefined, 0.026);
    bunny.oval(0.28, 0.36, '#efe7d6', -0.12, 0.38, 0.038, undefined, 0.02);

    // Neat tucked front paws and hind foot.
    bunny.oval(0.18, 0.1, '#ebe2cf', -0.18, 0.09, 0.068, undefined, 0.026);
    bunny.oval(0.22, 0.11, '#dfd2be', 0.07, 0.085, 0.066, undefined, 0.026);

    // Round rabbit head with plump cheeks.
    const headShape = this.shape(s => {
      s.moveTo(0, 0.24);
      s.bezierCurveTo(0.22, 0.24, 0.3, 0.08, 0.29, -0.08);
      s.bezierCurveTo(0.26, -0.21, 0.12, -0.23, 0, -0.23);
      s.bezierCurveTo(-0.14, -0.23, -0.28, -0.2, -0.3, -0.07);
      s.bezierCurveTo(-0.31, 0.08, -0.21, 0.24, 0, 0.24);
      s.closePath();
    });
    const head = this.part('bunny-head', -0.05, 0.88, 0.06);
    head.shape(headShape, '#e3d7c5', 0, 0, 0, undefined, 0.044);

    // Long expressive rabbit ears: one tall upright, one gently tilted sideways.
    const earShape = (w: number, h: number) =>
      this.shape(s => {
        s.moveTo(0, 0);
        s.bezierCurveTo(-w, h * 0.25, -w * 0.9, h * 0.9, 0, h);
        s.bezierCurveTo(w * 0.9, h * 0.9, w, h * 0.25, 0, 0);
        s.closePath();
      });

    const leftEar = head.child(-0.1, 0.17, -0.018, 1, [0, 0, 0.12]);
    leftEar.shape(earShape(0.1, 0.62), '#ddd0bc', 0, 0, 0, undefined, 0.03);
    leftEar.shape(earShape(0.055, 0.44), '#e8beb3', 0, 0.07, 0.028, undefined, 0.014);

    const rightEar = head.part('bunny-right-ear', 0.1, 0.17, -0.024, 1, [0, 0, -0.44]);
    rightEar.shape(earShape(0.1, 0.58), '#d6c8b3', 0, 0, 0, undefined, 0.03);
    rightEar.shape(earShape(0.052, 0.4), '#e8beb3', 0, 0.07, 0.028, undefined, 0.014);

    // Soft cheek highlights, rosy blush, twitchy pink nose, and gentle eyes.
    head.oval(0.15, 0.11, '#f4ede0', -0.08, -0.1, 0.044, undefined, 0.014);
    head.oval(0.15, 0.11, '#f4ede0', 0.08, -0.1, 0.044, undefined, 0.014);
    head.oval(0.09, 0.055, BLUSH, -0.19, -0.06, 0.046, undefined, 0.012);
    head.oval(0.09, 0.055, BLUSH, 0.19, -0.06, 0.046, undefined, 0.012);
    this.eye(head, -0.12, 0.03, 0.056, 0.04);
    this.eye(head, 0.11, 0.03, 0.056, 0.04);
    head.oval(0.078, 0.056, '#e2968b', -0.01, -0.06, 0.062, undefined, 0.016);
    head.stroke(
      [
        [-0.07, -0.12],
        [-0.035, -0.15],
        [-0.01, -0.1],
        [0.025, -0.15],
        [0.06, -0.12],
      ],
      INK,
      0.012,
      0.064,
    );

    this.animate(head, still, 'bunny', 0.64);
    this.animate(rightEar, bunnyFold, 'bunny');
  }
}
