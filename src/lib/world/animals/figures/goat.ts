import { BLUSH, CREAM, INK } from '../../paper/paper-colors';
import { goatHead, goatTail } from '../motions/goat-motion';
import { PaperAnimal } from '../paper-animal';
import type { AnimalBuilderContext } from '../shared';

/** A cream paper goat with swept horns, long ears, and a small beard. */
export class Goat extends PaperAnimal {
  private constructor(ctx: AnimalBuilderContext, x: number, z = 0.08) {
    super(ctx, 'paper-goat', x, z, 0.92);
  }

  static create(ctx: AnimalBuilderContext, x: number, z = 0.08): Goat {
    return new Goat(ctx, x, z).init();
  }

  protected paint(): void {
    const goat = this.canvas;
    this.shadow(1.18, 0.24, '#9a8e5f');
    // Far legs, near legs, torso, and face each occupy a separate paper band.
    for (const [x, z, color] of [
      [-0.34, -0.05, '#c9bea5'],
      [0.22, -0.05, '#c9bea5'],
      [-0.22, -0.018, CREAM],
      [0.34, -0.018, CREAM],
    ] as const) {
      goat.rect(0.085, 0.4, color, x, 0.02, z, undefined, 0.022);
      goat.rect(0.095, 0.075, INK, x, 0.02, z + 0.024, undefined, 0.008);
    }
    goat.shape(
      this.shape(s => {
        s.moveTo(-0.46, 0.43);
        s.bezierCurveTo(-0.54, 0.74, -0.35, 0.9, 0.01, 0.88);
        s.quadraticCurveTo(0.37, 0.95, 0.44, 0.7);
        s.lineTo(0.4, 0.44);
        s.quadraticCurveTo(0, 0.32, -0.46, 0.43);
        s.closePath();
      }),
      CREAM,
      0,
      0,
      0.04,
      undefined,
      0.034,
    );
    goat.oval(0.46, 0.23, '#e2d6bd', -0.07, 0.58, 0.076, undefined, 0.01);

    const tail = this.part('goat-tail', -0.43, 0.76, -0.06);
    tail.oval(0.13, 0.27, CREAM, -0.04, 0.09, 0, [0, 0, 0.55], 0.022);
    this.animate(tail, goatTail, 'goat');

    const head = this.part('goat-head', 0.4, 0.89, 0.09);
    for (const side of [-1, 1]) {
      head.shape(
        this.shape(s => {
          s.moveTo(-0.04, 0);
          s.quadraticCurveTo(-0.16, 0.24, -0.1, 0.42);
          s.quadraticCurveTo(-0.07, 0.23, 0.045, 0.01);
          s.closePath();
        }),
        '#b7a281',
        side * 0.095,
        0.15,
        -0.045 + (side + 1) * 0.014,
        undefined,
        0.018,
      );
      head.oval(0.29, 0.105, '#e2d6bd', side * 0.2, 0.08, -0.012, [0, 0, side * 0.2], 0.018);
      head.oval(0.18, 0.042, BLUSH, side * 0.23, 0.08, 0.008, [0, 0, side * 0.2], 0.008);
    }
    head.cut(
      [
        [-0.095, -0.18],
        [0.095, -0.18],
        [0, -0.43],
      ],
      '#d6c9ae',
      0,
      0,
      0.02,
      undefined,
      0.018,
    );
    head.oval(0.38, 0.49, CREAM, 0, -0.025, 0.04, undefined, 0.032);
    head.oval(0.28, 0.17, '#e2d6bd', 0, -0.2, 0.074, undefined, 0.014);
    for (const side of [-1, 1]) {
      this.eye(head, side * 0.092, 0.04, 0.09, 0.035);
      head.oval(0.055, 0.032, BLUSH, side * 0.125, -0.07, 0.09, undefined, 0.008);
      head.oval(0.026, 0.019, INK, side * 0.055, -0.19, 0.09, undefined, 0.008);
    }
    head.stroke(
      [
        [-0.055, -0.245],
        [0, -0.265],
        [0.055, -0.245],
      ],
      INK,
      0.01,
      0.09,
    );
    this.animate(head, goatHead, 'goat');
  }
}
