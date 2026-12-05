import type { PaperDetail } from '../../paper/paper-detail';
import { BLUSH, INK } from '../../paper/paper-colors';
import { bearHead, bearPaw } from '../motions/bear-motion';
import { PaperAnimal } from '../paper-animal';
import type { AnimalBuilderContext } from '../shared';

/** Large cozy seated summer woodland bear with layered cocoa fur and a friendly wave. */
export class Bear extends PaperAnimal {
  private constructor(ctx: AnimalBuilderContext, x: number, z = -1.04) {
    super(ctx, 'paper-bear', x, z, 1.04);
  }

  static create(ctx: AnimalBuilderContext, x: number, z = -1.04): Bear {
    return new Bear(ctx, x, z).init();
  }

  protected paint(): void {
    this.shadow(1.18, 0.28, '#9a8e5f');
    const head = this.head();
    this.animate(head, bearHead, 'bear', 0.5);
    this.body();
    this.paws();
  }

  /** Broad seated cocoa pear torso, darker haunch contour, and layered honey-tan belly. */
  private body(): void {
    const bear = this.canvas;
    const torso = this.shape(s => {
      s.moveTo(-0.42, 0.14);
      s.bezierCurveTo(-0.48, 0.46, -0.34, 0.86, 0, 0.92);
      s.bezierCurveTo(0.34, 0.86, 0.48, 0.46, 0.42, 0.14);
      s.quadraticCurveTo(0, 0.04, -0.42, 0.14);
      s.closePath();
    });
    bear.shape(torso, '#7f5940', 0, 0, 0, undefined, 0.048);

    // Tucked haunch shade and layered warm belly patch.
    bear.oval(0.36, 0.4, '#6e4c36', -0.22, 0.3, 0.05, undefined, 0.008);
    const belly = this.shape(s => {
      s.moveTo(-0.2, 0.72);
      s.quadraticCurveTo(0, 0.8, 0.2, 0.72);
      s.bezierCurveTo(0.28, 0.46, 0.22, 0.22, 0, 0.2);
      s.bezierCurveTo(-0.22, 0.22, -0.28, 0.46, -0.2, 0.72);
      s.closePath();
    });
    bear.shape(belly, '#c39e7a', 0, 0, 0.052, undefined, 0.018);
  }

  /** Seated hind paws with soft pads, calm left arm, and waving right paw. */
  private paws(): void {
    const bear = this.canvas;
    for (const side of [-1, 1]) {
      bear.oval(0.22, 0.18, '#6c4a35', side * 0.23, 0.14, 0.072, [0, 0, side * -0.14], 0.024);
      bear.oval(0.12, 0.1, '#dfc8a8', side * 0.23, 0.13, 0.098, undefined, 0.012);
    }

    // Left arm resting gently against the belly.
    bear.oval(0.18, 0.3, '#724f38', -0.32, 0.56, 0.072, [0, 0, -0.28], 0.022);

    // Animated right arm giving a warm woodland wave.
    const wave = this.part('bear-paw', 0.32, 0.68, 0.074, 1, [0, 0, 0.48]);
    wave.oval(0.17, 0.28, '#8a6247', 0.06, 0.06, 0, [0, 0, -0.24], 0.022);
    wave.oval(0.088, 0.088, '#dfc8a8', 0.1, 0.13, 0.024, undefined, 0.012);
    this.animate(wave, bearPaw, 'bear');
  }

  /** Sculpted cheeked bear head with round blush-lined ears, cream muzzle, and amber eyes. */
  private head(): PaperDetail {
    const head = this.part('bear-head', 0, 1.05, 0.114);
    for (const side of [-1, 1]) {
      head.oval(0.19, 0.19, '#734f39', side * 0.23, 0.21, -0.036, undefined, 0.02);
      head.oval(0.105, 0.105, '#dfb5a2', side * 0.23, 0.21, -0.014, undefined, 0.012);
    }

    const face = this.shape(s => {
      s.moveTo(0, 0.25);
      s.bezierCurveTo(0.24, 0.25, 0.32, 0.09, 0.31, -0.08);
      s.bezierCurveTo(0.27, -0.22, 0.12, -0.24, 0, -0.24);
      s.bezierCurveTo(-0.12, -0.24, -0.27, -0.22, -0.31, -0.08);
      s.bezierCurveTo(-0.32, 0.09, -0.24, 0.25, 0, 0.25);
      s.closePath();
    });
    head.shape(face, '#8a6247', 0, 0, 0, undefined, 0.048);

    head.oval(0.28, 0.21, '#efe2cb', 0, -0.1, 0.05, undefined, 0.022);
    head.oval(0.085, 0.05, BLUSH, -0.19, -0.05, 0.05, undefined, 0.012);
    head.oval(0.085, 0.05, BLUSH, 0.19, -0.05, 0.05, undefined, 0.012);
    this.eye(head, -0.115, 0.055, 0.052, 0.042);
    this.eye(head, 0.115, 0.055, 0.052, 0.042);

    head.oval(0.105, 0.074, INK, 0, -0.045, 0.074, undefined, 0.016);
    head.stroke(
      [
        [-0.06, -0.14],
        [0, -0.165],
        [0.06, -0.14],
      ],
      INK,
      0.011,
      0.074,
    );
    return head;
  }
}
