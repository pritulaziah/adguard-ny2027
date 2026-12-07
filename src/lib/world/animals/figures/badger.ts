import type { AnimalBuilderContext } from '../shared';
import { PaperAnimal } from '../paper-animal';
import { badgerNod } from '../motions/badger-motion';
import { BADGER_COAT, BADGER_SHADE, BADGER_MASK, CREAM, INK } from '../../paper/paper-colors';

/** A low, broad spring cub with short legs and two long facial stripes. */
export class Badger extends PaperAnimal {
  private constructor(ctx: AnimalBuilderContext, x: number, z = 0.1) {
    super(ctx, 'paper-badger', x, z, 0.88, 'badger');
  }

  static create(ctx: AnimalBuilderContext, x: number, z = 0.1): Badger {
    return new Badger(ctx, x, z).init();
  }

  protected paint(): void {
    const cub = this.canvas;
    this.shadow(1.38, 0.24, '#7a8f6f');
    cub.oval(0.26, 0.15, BADGER_SHADE, -0.6, 0.33, -0.054, [0, 0, -0.3], 0.018);
    for (const x of [-0.38, 0.25]) {
      cub.oval(0.18, 0.28, BADGER_MASK, x - 0.06, 0.18, -0.032, [0, 0, -0.06], 0.018);
    }
    const torso = this.shape(s => {
      s.moveTo(-0.52, 0.21);
      s.bezierCurveTo(-0.7, 0.34, -0.55, 0.64, -0.31, 0.67);
      s.bezierCurveTo(-0.05, 0.72, 0.25, 0.64, 0.4, 0.5);
      s.quadraticCurveTo(0.56, 0.27, 0.32, 0.19);
      s.quadraticCurveTo(-0.1, 0.12, -0.52, 0.21);
      s.closePath();
    });
    cub.shape(torso, BADGER_COAT, 0, 0, -0.012, undefined, 0.036);
    for (const x of [-0.35, 0.28]) {
      const paw = this.shape(s => {
        s.moveTo(-0.095, 0.27);
        s.quadraticCurveTo(0, 0.3, 0.075, 0.25);
        s.lineTo(0.065, 0.11);
        s.quadraticCurveTo(0.16, 0.025, 0.065, 0.025);
        s.lineTo(-0.08, 0.025);
        s.quadraticCurveTo(-0.115, 0.08, -0.095, 0.27);
        s.closePath();
      });
      cub.shape(paw, BADGER_MASK, x, 0, 0.026, undefined, 0.018);
    }
    this.head();
  }

  private head(): void {
    const head = this.part('badger-head', 0.32, 0.66, 0.06, 1, [0, 0, -0.06]);
    for (const side of [-1, 1]) {
      head.oval(0.17, 0.18, BADGER_MASK, side * 0.215, 0.21, -0.024, undefined, 0.018);
      head.oval(0.09, 0.095, BADGER_COAT, side * 0.215, 0.22, -0.004, undefined, 0.012);
    }
    const face = this.shape(s => {
      s.moveTo(0, 0.265);
      s.bezierCurveTo(0.21, 0.27, 0.32, 0.13, 0.29, -0.035);
      s.quadraticCurveTo(0.25, -0.18, 0.055, -0.235);
      s.quadraticCurveTo(-0.16, -0.21, -0.285, -0.055);
      s.bezierCurveTo(-0.34, 0.1, -0.22, 0.26, 0, 0.265);
      s.closePath();
    });
    head.shape(face, CREAM, 0, 0, 0.01, undefined, 0.026);
    for (const side of [-1, 1]) {
      const stripe = this.shape(s => {
        s.moveTo(side * 0.12, 0.235);
        s.quadraticCurveTo(side * 0.235, 0.19, side * 0.25, 0.08);
        s.quadraticCurveTo(side * 0.24, -0.03, side * 0.08 + 0.025, -0.18);
        s.quadraticCurveTo(side * 0.115, -0.025, side * 0.09, 0.075);
        s.quadraticCurveTo(side * 0.08, 0.17, side * 0.12, 0.235);
        s.closePath();
      });
      head.shape(stripe, BADGER_MASK, 0, 0, 0.038, undefined, 0.012);
      this.stillEye(head, side * 0.16, 0.015, 0.052, 0.033);
    }
    head.oval(0.13, 0.085, INK, 0.035, -0.17, 0.082, undefined, 0.014);
    this.animate(head, badgerNod);
  }
}
