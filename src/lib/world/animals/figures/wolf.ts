import type { PaperDetail } from '../../paper/paper-detail';
import { BLUSH, CREAM, INK } from '../../paper/paper-colors';
import { wolfHead, wolfTail } from '../motions/wolf-motion';
import { PaperAnimal } from '../paper-animal';
import type { AnimalBuilderContext } from '../shared';

/** Friendly silver-grey forest wolf in 3/4 profile with a winter ruff and bushy tail. */
export class Wolf extends PaperAnimal {
  private constructor(ctx: AnimalBuilderContext, x: number, z = -1.04) {
    super(ctx, 'paper-wolf', x, z, 0.96);
  }

  static create(ctx: AnimalBuilderContext, x: number, z = -1.04): Wolf {
    return new Wolf(ctx, x, z).init();
  }

  protected paint(): void {
    this.shadow(1.16, 0.24, '#876d5d');
    const head = this.head();
    this.animate(head, wolfHead, 'wolf', 0.48);
    this.tail();
    this.legs();
    this.torso();
  }

  /** Sweeping bushy silver tail with a cream tip curling behind the haunch. */
  private tail(): void {
    const tail = this.part('wolf-tail', -0.44, 0.64, -0.072);
    const plume = this.shape(s => {
      s.moveTo(0.05, 0.04);
      s.bezierCurveTo(-0.24, 0.06, -0.44, -0.14, -0.34, -0.42);
      s.bezierCurveTo(-0.24, -0.5, -0.04, -0.42, -0.04, -0.22);
      s.bezierCurveTo(-0.04, -0.08, 0.02, -0.02, 0.08, -0.02);
      s.closePath();
    });
    tail.shape(plume, '#7a848e', 0, 0, 0, undefined, 0.028);

    const tip = this.shape(s => {
      s.moveTo(-0.34, -0.42);
      s.bezierCurveTo(-0.24, -0.5, -0.04, -0.42, -0.06, -0.27);
      s.lineTo(-0.16, -0.32);
      s.lineTo(-0.24, -0.25);
      s.lineTo(-0.32, -0.34);
      s.closePath();
    });
    tail.shape(tip, CREAM, 0, 0, 0.03, undefined, 0.014);
    this.animate(tail, wolfTail, 'wolf');
  }

  /** Four neat wolf legs with soft snow-cream paws layered cleanly behind the body. */
  private legs(): void {
    const wolf = this.canvas;
    for (const [lx, shade, paw, legZ, pawZ] of [
      [-0.31, '#6f7882', '#ded8cc', -0.036, -0.014],
      [0.16, '#6f7882', '#ded8cc', -0.036, -0.014],
      [-0.19, '#86909a', '#f0ece1', 0.004, 0.028],
      [0.28, '#86909a', '#f0ece1', 0.004, 0.028],
    ] as const) {
      wolf.rect(0.095, 0.42, shade, lx, 0.06, legZ, undefined, 0.02);
      wolf.oval(0.14, 0.082, paw, lx + 0.015, 0.052, pawZ, undefined, 0.014);
    }
  }

  /** Rounded silver-grey torso with haunch contour, cream belly, and fluffy winter ruff. */
  private torso(): void {
    const wolf = this.canvas;
    const body = this.shape(s => {
      s.moveTo(-0.46, 0.62);
      s.bezierCurveTo(-0.5, 0.4, -0.2, 0.37, 0.16, 0.4);
      s.bezierCurveTo(0.42, 0.43, 0.48, 0.64, 0.42, 0.94);
      s.bezierCurveTo(0.38, 1.04, 0.22, 1.05, 0.16, 0.94);
      s.bezierCurveTo(0.1, 0.82, 0.02, 0.78, -0.18, 0.8);
      s.bezierCurveTo(-0.36, 0.81, -0.45, 0.74, -0.46, 0.62);
      s.closePath();
    });
    wolf.shape(body, '#838d97', 0, 0, 0.046, undefined, 0.044);

    // Subtle haunch contour and soft cream underbelly.
    wolf.oval(0.32, 0.34, '#747e88', -0.25, 0.57, 0.092, undefined, 0.008);
    const belly = this.shape(s => {
      s.moveTo(-0.2, 0.42);
      s.quadraticCurveTo(0.02, 0.4, 0.25, 0.44);
      s.quadraticCurveTo(0.04, 0.54, -0.2, 0.42);
      s.closePath();
    });
    wolf.shape(belly, CREAM, 0, 0, 0.092, undefined, 0.012);

    // Fluffy scalloped winter chest ruff framing the neck.
    const ruff = this.shape(s => {
      s.moveTo(0.14, 0.94);
      s.quadraticCurveTo(0.28, 0.98, 0.44, 0.9);
      s.bezierCurveTo(0.49, 0.76, 0.44, 0.6, 0.32, 0.56);
      s.quadraticCurveTo(0.24, 0.64, 0.2, 0.58);
      s.quadraticCurveTo(0.1, 0.66, 0.12, 0.78);
      s.closePath();
    });
    wolf.shape(ruff, '#efeae0', 0, 0, 0.106, undefined, 0.018);
  }

  /** Friendly sculpted wolf head with tall blush-lined ears, cheek tuft, and sparkle eye. */
  private head(): PaperDetail {
    const head = this.part('wolf-head', 0.34, 1.02, 0.132);
    for (const [ex, rot] of [
      [-0.1, 0.14],
      [0.08, -0.1],
    ]) {
      const ear = head.child(ex, 0.16, -0.024, 1, [0, 0, rot]);
      ear.cut(
        [
          [-0.075, 0],
          [0, 0.26],
          [0.085, 0],
        ],
        '#76808a',
        0,
        0,
        0,
        undefined,
        0.02,
      );
      ear.cut(
        [
          [-0.04, 0.035],
          [0, 0.18],
          [0.045, 0.035],
        ],
        '#e7c3b2',
        0,
        0,
        0.022,
        undefined,
        0.01,
      );
    }

    const skull = this.shape(s => {
      s.moveTo(-0.22, -0.02);
      s.bezierCurveTo(-0.26, 0.18, -0.04, 0.26, 0.14, 0.2);
      s.bezierCurveTo(0.26, 0.15, 0.38, 0.04, 0.41, -0.04);
      s.bezierCurveTo(0.42, -0.14, 0.24, -0.2, 0.02, -0.19);
      s.lineTo(-0.18, -0.2);
      s.quadraticCurveTo(-0.26, -0.12, -0.22, -0.02);
      s.closePath();
    });
    head.shape(skull, '#8c96a0', 0, 0, 0.012, undefined, 0.042);

    // Cream cheek mask and muzzle echoing the Fox's warm storybook style.
    const cheek = this.shape(s => {
      s.moveTo(-0.18, -0.18);
      s.quadraticCurveTo(0.08, -0.21, 0.39, -0.11);
      s.quadraticCurveTo(0.41, -0.04, 0.28, -0.01);
      s.quadraticCurveTo(0.12, -0.03, -0.06, -0.08);
      s.quadraticCurveTo(-0.18, -0.1, -0.18, -0.18);
      s.closePath();
    });
    head.shape(cheek, CREAM, 0, 0, 0.056, undefined, 0.016);

    head.oval(0.075, 0.046, BLUSH, 0.06, -0.06, 0.074, undefined, 0.01);
    this.eye(head, 0.045, 0.055, 0.074, 0.042);
    head.oval(0.09, 0.066, INK, 0.39, -0.045, 0.074, undefined, 0.016);
    head.stroke(
      [
        [0.24, -0.12],
        [0.31, -0.145],
        [0.37, -0.115],
      ],
      INK,
      0.01,
      0.076,
    );
    return head;
  }
}
