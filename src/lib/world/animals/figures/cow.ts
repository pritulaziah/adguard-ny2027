import type { PaperDetail } from '../../paper/paper-detail';
import type { AnimalBuilderContext } from '../shared';
import { PaperAnimal } from '../paper-animal';
import { cowEar, cowHead, cowTail } from '../motions/cow-motion';
import { BLUSH, INK } from '../../paper/paper-colors';

/** Spotted paper dairy cow standing in the summer meadow with a brass bell and twitching ear. */
export class Cow extends PaperAnimal {
  private constructor(ctx: AnimalBuilderContext, x: number, z = -1.04) {
    super(ctx, 'paper-cow', x, z, 0.92);
  }

  static create(ctx: AnimalBuilderContext, x: number, z = -1.04): Cow {
    return new Cow(ctx, x, z).init();
  }

  protected paint(): void {
    this.shadow(1.32, 0.24, '#9a8e5f');
    const head = this.head();
    this.animate(head, cowHead, 'cow', 0.5);
    this.tail();
    this.legs();
    this.torso();
    this.collar();
    this.ears(head);
    this.face(head);
  }

  /** Swishing rope tail with a dark brown tuft behind the rear haunch. */
  private tail(): void {
    const tail = this.part('cow-tail', -0.5, 0.72, -0.03);
    tail.shape(
      this.shape(s => {
        s.moveTo(0, 0);
        s.quadraticCurveTo(-0.14, -0.08, -0.18, -0.34);
        s.lineTo(-0.12, -0.35);
        s.quadraticCurveTo(-0.08, -0.13, 0.04, -0.04);
        s.closePath();
      }),
      '#e8dfd0',
      0,
      0,
      0,
      undefined,
      0.024,
    );
    tail.oval(0.12, 0.16, '#654d3c', -0.16, -0.38, 0.015, undefined, 0.022);
    this.animate(tail, cowTail, 'cow');
  }

  /** Back legs and front legs with dark hooves. */
  private legs(): void {
    const cow = this.canvas;
    for (const [lx, shade, lz] of [
      [-0.36, '#ddd3c0', -0.028],
      [0.24, '#ddd3c0', -0.028],
      [-0.24, '#f2ead9', 0.024],
      [0.36, '#f2ead9', 0.024],
    ] as const) {
      cow.rect(0.11, 0.42, shade, lx, 0.05, lz, undefined, 0.028);
      cow.rect(0.12, 0.085, '#4c423a', lx, 0.01, lz + 0.01, undefined, 0.03);
    }
  }

  /** Soft pink udder, plump rounded torso, and the dairy spots across it. */
  private torso(): void {
    const cow = this.canvas;
    cow.oval(0.24, 0.16, '#e5b1a8', -0.1, 0.36, 0.012, undefined, 0.022);

    const bodyShape = this.shape(s => {
      s.moveTo(-0.48, 0.44);
      s.bezierCurveTo(-0.56, 0.72, -0.44, 0.98, -0.12, 0.98);
      s.lineTo(0.32, 0.96);
      s.bezierCurveTo(0.54, 0.94, 0.58, 0.68, 0.48, 0.44);
      s.quadraticCurveTo(0.02, 0.36, -0.48, 0.44);
      s.closePath();
    });
    cow.shape(bodyShape, '#f5eee0', 0, 0, 0, undefined, 0.052);

    // Warm brown dairy spots across the back and flank.
    cow.oval(0.34, 0.28, '#6b513e', -0.22, 0.8, 0.044, [0, 0, 0.25], 0.016);
    cow.oval(0.26, 0.22, '#6b513e', 0.16, 0.62, 0.044, [0, 0, -0.3], 0.016);
    cow.oval(0.18, 0.15, '#7c604a', -0.34, 0.56, 0.042, [0, 0, -0.2], 0.014);
  }

  /** Neck contour that turns into the collar, the brass ring, and the bell. */
  private collar(): void {
    const cow = this.canvas;
    cow.shape(
      this.shape(s => {
        s.moveTo(0.25, 0.97);
        s.lineTo(0.31, 1.0);
        s.quadraticCurveTo(0.29, 0.83, 0.43, 0.74);
        s.quadraticCurveTo(0.48, 0.71, 0.54, 0.72);
        s.lineTo(0.54, 0.66);
        s.quadraticCurveTo(0.46, 0.635, 0.38, 0.68);
        s.quadraticCurveTo(0.23, 0.8, 0.25, 0.97);
        s.closePath();
      }),
      '#956346',
      0,
      0,
      0.054,
      undefined,
      0.02,
    );
    cow.shape(
      this.shape(s => {
        s.moveTo(0.25, 0.97);
        s.quadraticCurveTo(0.23, 0.8, 0.38, 0.68);
        s.quadraticCurveTo(0.46, 0.635, 0.54, 0.66);
        s.lineTo(0.54, 0.671);
        s.quadraticCurveTo(0.46, 0.648, 0.386, 0.69);
        s.quadraticCurveTo(0.245, 0.804, 0.261, 0.975);
        s.closePath();
      }),
      '#704b38',
      0,
      0,
      0.075,
      undefined,
      0.008,
    );

    const ring = this.shape(s => s.absellipse(0, 0, 0.021, 0.027, 0, Math.PI * 2, false, 0));
    ring.holes.push(this.shape(s => s.absellipse(0, 0, 0.011, 0.016, 0, Math.PI * 2, true, 0)));
    cow.shape(ring, '#b88c34', 0.51, 0.667, 0.084, undefined, 0.012);

    const bell = cow.child(0.51, 0.62, 0.092);
    bell.shape(
      this.shape(s => {
        s.moveTo(-0.045, 0.02);
        s.lineTo(0.045, 0.02);
        s.lineTo(0.08, -0.13);
        s.lineTo(-0.08, -0.13);
        s.closePath();
      }),
      '#e4b956',
      0,
      0,
      0,
      undefined,
      0.022,
    );
    bell.oval(0.05, 0.05, '#b88c34', 0, -0.145, 0.01, undefined, 0.016);
  }

  /** Friendly head with warm cream horns, ready for the ears and the face. */
  private head(): PaperDetail {
    const head = this.part('cow-head', 0.58, 0.96, 0.075);
    head.shape(
      this.shape(s => {
        s.moveTo(0, 0.24);
        s.bezierCurveTo(0.2, 0.24, 0.27, 0.08, 0.25, -0.1);
        s.bezierCurveTo(0.22, -0.24, 0.1, -0.28, 0, -0.28);
        s.bezierCurveTo(-0.12, -0.28, -0.24, -0.22, -0.26, -0.08);
        s.bezierCurveTo(-0.28, 0.1, -0.18, 0.24, 0, 0.24);
        s.closePath();
      }),
      '#f6efe2',
      0,
      0,
      0,
      undefined,
      0.048,
    );

    // Forehead spot and two small curved cream horns.
    head.oval(0.24, 0.18, '#6b513e', -0.09, 0.12, 0.044, undefined, 0.014);
    for (const side of [-1, 1]) {
      head.shape(
        this.shape(s => {
          s.moveTo(0, 0);
          s.quadraticCurveTo(side * 0.07, 0.1, side * 0.03, 0.17);
          s.quadraticCurveTo(side * -0.02, 0.12, side * -0.05, 0.02);
          s.closePath();
        }),
        '#ded1b4',
        side * 0.13,
        0.2,
        -0.015,
        undefined,
        0.024,
      );
    }
    return head;
  }

  /** Left and right floppy ears. The right ear carries the twitch. */
  private ears(head: PaperDetail): void {
    const earShape = this.shape(s => {
      s.moveTo(0, 0.04);
      s.bezierCurveTo(0.12, 0.09, 0.26, 0.04, 0.28, -0.04);
      s.bezierCurveTo(0.22, -0.12, 0.08, -0.09, 0, -0.02);
      s.closePath();
    });
    const leftEar = head.child(-0.19, 0.11, -0.02, [-1, 1, 1], [0, 0, 0.22]);
    leftEar.shape(earShape, '#6b513e', 0, 0, 0, undefined, 0.024);
    const rightEar = head.part('cow-right-ear', 0.19, 0.11, -0.015, 1, [0, 0, -0.18]);
    rightEar.shape(earShape, '#ede4d3', 0, 0, 0, undefined, 0.024);
    rightEar.oval(0.15, 0.065, '#e8b5aa', 0.13, -0.01, 0.022, undefined, 0.012);
    this.animate(rightEar, cowEar, 'cow');
  }

  /** Soft pink snout, nostrils, blush, gentle smile, and sparkle eyes. */
  private face(head: PaperDetail): void {
    head.oval(0.36, 0.22, '#ebb9ad', 0.02, -0.15, 0.052, undefined, 0.022);
    head.oval(0.052, 0.036, '#875c55', -0.07, -0.14, 0.072, undefined, 0.012);
    head.oval(0.052, 0.036, '#875c55', 0.11, -0.14, 0.072, undefined, 0.012);
    head.oval(0.085, 0.05, BLUSH, -0.15, -0.04, 0.052, undefined, 0.012);
    head.oval(0.085, 0.05, BLUSH, 0.17, -0.04, 0.052, undefined, 0.012);
    this.eye(head, -0.09, 0.05, 0.056, 0.046);
    this.eye(head, 0.11, 0.05, 0.056, 0.046);
    head.stroke(
      [
        [-0.04, -0.2],
        [0.02, -0.22],
        [0.08, -0.2],
      ],
      INK,
      0.011,
      0.074,
    );
    head.rect(0.04, 0.02, '#6b513e', -0.02, 0.24, 0.04, undefined, 0.014);
  }
}
