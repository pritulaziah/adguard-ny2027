import type { PaperDetail } from '../../paper/paper-detail';
import { BLUSH, CREAM, INK } from '../../paper/paper-colors';
import { mouseHead, mouseTail } from '../motions/mouse-motion';
import { PaperAnimal } from '../paper-animal';
import type { AnimalBuilderContext } from '../shared';

/** Cozy seated autumn harvest mouse with big round blush-lined ears, whiskers, and curled tail. */
export class Mouse extends PaperAnimal {
  private constructor(ctx: AnimalBuilderContext, x: number, z = -1.02) {
    super(ctx, 'paper-mouse', x, z, 0.78);
  }

  static create(ctx: AnimalBuilderContext, x: number, z = -1.02): Mouse {
    return new Mouse(ctx, x, z).init();
  }

  protected paint(): void {
    this.shadow(0.84, 0.24, '#876d5d');
    const head = this.head();
    this.animate(head, mouseHead, 'mouse', 0.44);
    this.tail();
    this.body();
  }

  /** Slender curled blush-pink tail sweeping gracefully behind the seated body. */
  private tail(): void {
    const tail = this.part('mouse-tail', 0.22, 0.16, -0.056);
    const curl = this.shape(s => {
      s.moveTo(-0.02, -0.02);
      s.bezierCurveTo(0.28, -0.04, 0.5, 0.16, 0.45, 0.45);
      s.bezierCurveTo(0.42, 0.62, 0.28, 0.68, 0.17, 0.59);
      s.bezierCurveTo(0.13, 0.55, 0.17, 0.5, 0.21, 0.53);
      s.bezierCurveTo(0.29, 0.59, 0.37, 0.55, 0.39, 0.43);
      s.bezierCurveTo(0.43, 0.2, 0.24, 0.04, -0.02, 0.05);
      s.closePath();
    });
    tail.shape(curl, '#d8a59b', 0, 0, 0, undefined, 0.024);
    this.animate(tail, mouseTail, 'mouse');
  }

  /** Plump seated warm-taupe pear body with tucked haunch shading, cream tummy, and neat paws. */
  private body(): void {
    const mouse = this.canvas;
    const torso = this.shape(s => {
      s.moveTo(-0.32, 0.12);
      s.bezierCurveTo(-0.37, 0.4, -0.24, 0.7, 0, 0.74);
      s.bezierCurveTo(0.24, 0.7, 0.36, 0.4, 0.32, 0.12);
      s.quadraticCurveTo(0, 0.04, -0.32, 0.12);
      s.closePath();
    });
    mouse.shape(torso, '#b8a38d', 0, 0, 0, undefined, 0.044);

    // Tucked hind haunch shading and soft cream chest bib.
    mouse.oval(0.29, 0.33, '#a48f79', 0.16, 0.24, 0.046, undefined, 0.008);
    const belly = this.shape(s => {
      s.moveTo(-0.15, 0.62);
      s.quadraticCurveTo(0, 0.69, 0.15, 0.62);
      s.quadraticCurveTo(0.18, 0.34, 0, 0.22);
      s.quadraticCurveTo(-0.18, 0.34, -0.15, 0.62);
      s.closePath();
    });
    mouse.shape(belly, CREAM, 0, 0, 0.046, undefined, 0.018);

    // Neat rosy-cream paws tucked together at the base.
    mouse.oval(0.14, 0.095, '#eadbc7', -0.1, 0.085, 0.068, undefined, 0.024);
    mouse.oval(0.14, 0.095, '#eadbc7', 0.1, 0.085, 0.068, undefined, 0.024);
  }

  /** Rounded cheeked face, big round blush-lined ears, sparkle eyes, pink nose, and whiskers. */
  private head(): PaperDetail {
    const head = this.part('mouse-head', 0, 0.88, 0.096);
    for (const side of [-1, 1]) {
      head.oval(0.32, 0.32, '#b09a84', side * 0.26, 0.22, -0.032, undefined, 0.026);
      head.oval(0.2, 0.2, '#e6b8ad', side * 0.26, 0.22, -0.004, undefined, 0.014);
    }

    const face = this.shape(s => {
      s.moveTo(0, 0.23);
      s.bezierCurveTo(0.2, 0.23, 0.32, 0.08, 0.31, -0.07);
      s.bezierCurveTo(0.26, -0.19, 0.12, -0.24, 0, -0.24);
      s.bezierCurveTo(-0.12, -0.24, -0.26, -0.19, -0.31, -0.07);
      s.bezierCurveTo(-0.32, 0.08, -0.2, 0.23, 0, 0.23);
      s.closePath();
    });
    head.shape(face, '#c1ac96', 0, 0, 0.012, undefined, 0.044);

    // Soft cream muzzle cheeks, rosy blush, sparkle eyes, pink nose, and crisp whiskers.
    head.oval(0.16, 0.12, CREAM, -0.075, -0.11, 0.058, undefined, 0.014);
    head.oval(0.16, 0.12, CREAM, 0.075, -0.11, 0.058, undefined, 0.014);
    head.oval(0.085, 0.05, BLUSH, -0.19, -0.06, 0.058, undefined, 0.012);
    head.oval(0.085, 0.05, BLUSH, 0.19, -0.06, 0.058, undefined, 0.012);
    this.eye(head, -0.115, 0.035, 0.06, 0.04);
    this.eye(head, 0.115, 0.035, 0.06, 0.04);

    head.oval(0.08, 0.058, '#e09388', 0, -0.065, 0.074, undefined, 0.016);
    head.stroke(
      [
        [-0.062, -0.13],
        [-0.028, -0.16],
        [0, -0.115],
        [0.028, -0.16],
        [0.062, -0.13],
      ],
      INK,
      0.011,
      0.076,
    );

    for (const sign of [-1, 1]) {
      head.stroke(
        [
          [sign * 0.18, -0.07],
          [sign * 0.4, -0.04],
        ],
        '#eee6d4',
        0.01,
        0.076,
      );
      head.stroke(
        [
          [sign * 0.18, -0.11],
          [sign * 0.41, -0.13],
        ],
        '#eee6d4',
        0.01,
        0.076,
      );
    }
    return head;
  }
}
