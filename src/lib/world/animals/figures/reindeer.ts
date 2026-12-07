import type { PaperDetail } from '../../paper/paper-detail';
import type { AnimalBuilderContext } from '../shared';
import { PaperAnimal } from '../paper-animal';
import { reindeerBow, reindeerEar } from '../motions/reindeer-motion';
import {
  BLUSH,
  DEER_EAR_INNER,
  INK,
  REINDEER_ANTLER,
  REINDEER_ANTLER_SHADE,
  REINDEER_COAT,
  REINDEER_FACE,
  REINDEER_LEG,
  REINDEER_MANE,
  REINDEER_MUZZLE,
  REINDEER_SHADE,
} from '../../paper/paper-colors';

/** A winter reindeer with branching antlers and a cream neck ruff. */
export class Reindeer extends PaperAnimal {
  private constructor(ctx: AnimalBuilderContext, x: number, z = -1.95) {
    super(ctx, 'paper-reindeer', x, z, 0.9, 'reindeer');
  }

  static create(ctx: AnimalBuilderContext, x: number, z = -1.95): Reindeer {
    return new Reindeer(ctx, x, z).init();
  }

  protected paint(): void {
    this.shadow(1.58, 0.26, '#849099');
    this.legsAndTail();
    this.body();
    const head = this.head();
    const ear = this.ears(head);
    this.face(head);
    this.animate(head, reindeerBow);
    this.animate(ear, reindeerEar);
  }

  /** Curved paper legs with separate silhouettes and rounded hooves inside the shadow. */
  private legsAndTail(): void {
    const deer = this.canvas;
    const tail = this.shape(s => {
      s.moveTo(-0.56, 0.95);
      s.quadraticCurveTo(-0.77, 1.03, -0.71, 1.17);
      s.quadraticCurveTo(-0.59, 1.14, -0.52, 0.99);
      s.closePath();
    });
    deer.shape(tail, REINDEER_MANE, 0, 0, -0.058, undefined, 0.016);

    const hoof = this.shape(s => {
      s.moveTo(-0.046, 0.1);
      s.quadraticCurveTo(0.005, 0.11, 0.045, 0.095);
      s.quadraticCurveTo(0.057, 0.065, 0.071, 0.04);
      s.quadraticCurveTo(0.077, 0.017, 0.05, 0.015);
      s.lineTo(-0.041, 0.015);
      s.quadraticCurveTo(-0.062, 0.018, -0.055, 0.043);
      s.closePath();
    });
    for (const [x, z, lean] of [
      [-0.49, -0.048, -0.065],
      [0.17, -0.048, 0.018],
      [-0.29, -0.02, -0.065],
      [0.38, -0.02, 0.018],
    ] as const) {
      const leg = this.shape(s => {
        s.moveTo(-0.085, 0.79);
        s.quadraticCurveTo(0.005, 0.83, 0.09, 0.79);
        s.bezierCurveTo(0.087, 0.62, lean + 0.047, 0.49, lean + 0.041, 0.38);
        s.quadraticCurveTo(lean + 0.031, 0.24, 0.039, 0.075);
        s.quadraticCurveTo(0, 0.055, -0.041, 0.075);
        s.quadraticCurveTo(lean - 0.036, 0.24, lean - 0.043, 0.38);
        s.bezierCurveTo(lean - 0.05, 0.49, -0.098, 0.63, -0.085, 0.79);
        s.closePath();
      });
      deer.shape(leg, REINDEER_LEG, x, 0, z, undefined, 0.014);
      deer.shape(hoof, INK, x, 0, z + 0.018, undefined, 0.008);
    }
  }

  /** Sturdy winter silhouette with an arched neck, pale underbelly, and cream ruff. */
  private body(): void {
    const deer = this.canvas;
    const torso = this.shape(s => {
      s.moveTo(-0.56, 0.68);
      s.bezierCurveTo(-0.7, 0.88, -0.64, 1.12, -0.44, 1.15);
      s.quadraticCurveTo(-0.18, 1.13, 0.06, 1.24);
      s.bezierCurveTo(0.18, 1.32, 0.22, 1.54, 0.34, 1.59);
      s.quadraticCurveTo(0.46, 1.6, 0.49, 1.46);
      s.bezierCurveTo(0.51, 1.26, 0.56, 0.96, 0.48, 0.75);
      s.bezierCurveTo(0.38, 0.59, -0.26, 0.56, -0.56, 0.68);
      s.closePath();
    });
    deer.shape(torso, REINDEER_COAT, 0, 0, 0.012, undefined, 0.032);

    const belly = this.shape(s => {
      s.moveTo(-0.36, 0.66);
      s.quadraticCurveTo(-0.07, 0.58, 0.24, 0.66);
      s.quadraticCurveTo(-0.06, 0.76, -0.36, 0.66);
      s.closePath();
    });
    deer.shape(belly, REINDEER_MUZZLE, 0, 0, 0.048, undefined, 0.008);

    const ruff = this.shape(s => {
      s.moveTo(0.2, 1.46);
      s.quadraticCurveTo(0.11, 1.28, 0.14, 1.12);
      s.quadraticCurveTo(0.08, 1.02, 0.18, 0.94);
      s.quadraticCurveTo(0.17, 0.8, 0.31, 0.79);
      s.quadraticCurveTo(0.39, 0.7, 0.48, 0.79);
      s.bezierCurveTo(0.57, 0.92, 0.56, 1.22, 0.48, 1.44);
      s.quadraticCurveTo(0.35, 1.52, 0.2, 1.46);
      s.closePath();
    });
    deer.shape(ruff, REINDEER_MANE, 0, 0, 0.06, undefined, 0.014);
  }

  /** Movable head part carrying two slender sweeping crescent reindeer antlers. */
  private head(): PaperDetail {
    const head = this.part('reindeer-head', 0.34, 1.52, 0.12);
    const nearAntler = this.shape(s => {
      // Slender pedicle rising cleanly from the crown before branching
      s.moveTo(0.02, -0.02);
      s.quadraticCurveTo(0.015, 0.08, 0.03, 0.14);
      // Forward brow tine arching gently over the forehead
      s.quadraticCurveTo(0.12, 0.17, 0.22, 0.22);
      s.quadraticCurveTo(0.245, 0.24, 0.22, 0.255);
      s.quadraticCurveTo(0.11, 0.215, 0.0, 0.2);
      // Inner C-curve sweeping back and rising to a slender inner tine
      s.quadraticCurveTo(-0.09, 0.26, -0.15, 0.38);
      s.quadraticCurveTo(-0.07, 0.48, -0.015, 0.61);
      s.quadraticCurveTo(-0.01, 0.64, -0.04, 0.635);
      s.quadraticCurveTo(-0.11, 0.52, -0.2, 0.44);
      // Main C-beam curving high and forward to the crown tip
      s.quadraticCurveTo(-0.25, 0.57, -0.17, 0.76);
      s.quadraticCurveTo(-0.13, 0.83, -0.095, 0.87);
      s.quadraticCurveTo(-0.105, 0.9, -0.14, 0.88);
      s.quadraticCurveTo(-0.23, 0.78, -0.275, 0.63);
      // Tall rear-top fork curving upward
      s.quadraticCurveTo(-0.335, 0.72, -0.375, 0.82);
      s.quadraticCurveTo(-0.395, 0.84, -0.415, 0.81);
      s.quadraticCurveTo(-0.375, 0.67, -0.315, 0.54);
      // Swept back spur on the outer arch
      s.quadraticCurveTo(-0.405, 0.57, -0.485, 0.635);
      s.quadraticCurveTo(-0.515, 0.645, -0.515, 0.61);
      s.quadraticCurveTo(-0.415, 0.515, -0.305, 0.445);
      // Smooth slender crescent underside returning cleanly to the pedicle
      s.bezierCurveTo(-0.23, 0.29, -0.11, 0.16, -0.022, -0.02);
      s.closePath();
    });
    const farAntler = this.shape(s => {
      // Slender far beam rising smoothly behind the brow before forking high
      s.moveTo(0.018, -0.02);
      s.bezierCurveTo(0.035, 0.14, 0.065, 0.3, 0.085, 0.44);
      // Forward upper tine sweeping cleanly outward
      s.quadraticCurveTo(0.16, 0.52, 0.235, 0.62);
      s.quadraticCurveTo(0.245, 0.65, 0.215, 0.648);
      s.quadraticCurveTo(0.135, 0.56, 0.065, 0.5);
      // Tall main tip arching up
      s.quadraticCurveTo(0.05, 0.65, 0.085, 0.81);
      s.quadraticCurveTo(0.085, 0.84, 0.055, 0.83);
      s.quadraticCurveTo(0.0, 0.69, 0.005, 0.53);
      // Upper inner tine echoing the near crown without crossing it
      s.quadraticCurveTo(-0.055, 0.62, -0.095, 0.72);
      s.quadraticCurveTo(-0.115, 0.74, -0.132, 0.71);
      s.quadraticCurveTo(-0.08, 0.56, -0.008, 0.42);
      s.bezierCurveTo(-0.002, 0.26, -0.012, 0.12, -0.02, -0.02);
      s.closePath();
    });
    head
      .child(0.08, 0.165, -0.04, [0.84, 0.86, 1], [0, 0, -0.12])
      .shape(farAntler, REINDEER_ANTLER_SHADE, 0, 0, 0, undefined, 0.012);
    head
      .child(-0.04, 0.165, -0.024, [0.96, 0.96, 1], [0, 0, 0.04])
      .shape(nearAntler, REINDEER_ANTLER, 0, 0, 0, undefined, 0.012);
    return head;
  }

  /** Static far ear and movable near leaf-shaped ear. */
  private ears(head: PaperDetail): PaperDetail {
    const earShape = this.shape(s => {
      s.moveTo(0, 0);
      s.quadraticCurveTo(-0.24, 0.08, -0.29, 0.24);
      s.quadraticCurveTo(-0.09, 0.26, 0.04, 0.05);
      s.closePath();
    });
    head
      .child(0.06, 0.15, -0.01, [-0.68, 0.72, 1], [0, 0, 0.18])
      .shape(earShape, REINDEER_SHADE, 0, 0, 0, undefined, 0.01);
    const ear = head.part('reindeer-ear', -0.12, 0.14, 0.004);
    ear.shape(earShape, REINDEER_COAT, 0, 0, 0, undefined, 0.01);
    ear.oval(0.15, 0.056, DEER_EAR_INNER, -0.13, 0.13, 0.012, [0, 0, -0.6], 0.006);
    return ear;
  }

  /** Profile face with a soft curved bridge, pale velvety muzzle, dark nose, and clear eye. */
  private face(head: PaperDetail): void {
    const profile = this.shape(s => {
      s.moveTo(-0.22, -0.02);
      s.bezierCurveTo(-0.24, 0.19, -0.05, 0.27, 0.12, 0.2);
      s.bezierCurveTo(0.22, 0.16, 0.28, 0.04, 0.41, 0.01);
      s.quadraticCurveTo(0.51, -0.01, 0.53, -0.09);
      s.bezierCurveTo(0.55, -0.19, 0.46, -0.27, 0.33, -0.25);
      s.quadraticCurveTo(0.18, -0.23, 0.07, -0.17);
      s.quadraticCurveTo(-0.07, -0.19, -0.17, -0.14);
      s.quadraticCurveTo(-0.22, -0.1, -0.22, -0.02);
      s.closePath();
    });
    head.shape(profile, REINDEER_FACE, 0, 0, 0.026, undefined, 0.026);

    const muzzle = this.shape(s => {
      s.moveTo(0.28, -0.05);
      s.quadraticCurveTo(0.41, -0.01, 0.51, -0.09);
      s.bezierCurveTo(0.54, -0.17, 0.46, -0.25, 0.34, -0.24);
      s.quadraticCurveTo(0.25, -0.22, 0.24, -0.13);
      s.quadraticCurveTo(0.24, -0.08, 0.28, -0.05);
      s.closePath();
    });
    head.shape(muzzle, REINDEER_MUZZLE, 0, 0, 0.056, undefined, 0.01);

    head.oval(0.085, 0.048, BLUSH, 0.11, -0.055, 0.056, undefined, 0.006);
    this.stillEye(head, 0.045, 0.065, 0.056, 0.048);
    head.oval(0.088, 0.072, INK, 0.505, -0.085, 0.07, [0, 0, -0.15], 0.012);
    head.stroke(
      [
        [0.34, -0.195],
        [0.4, -0.212],
        [0.46, -0.192],
      ],
      INK,
      0.011,
      0.07,
    );
  }
}
