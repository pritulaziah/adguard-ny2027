import type { PaperDetail } from '../../paper/paper-detail';
import { BLUSH, CREAM, INK } from '../../paper/paper-colors';
import { sheepHead } from '../motions/sheep-motion';
import { PaperAnimal } from '../paper-animal';
import type { AnimalBuilderContext } from '../shared';

/** Fluffy cream paper sheep in the summer meadow, scaled below the dairy cow. */
export class Sheep extends PaperAnimal {
  private constructor(ctx: AnimalBuilderContext, x: number, z = -1.04) {
    super(ctx, 'paper-sheep', x, z, 0.86);
  }

  static create(ctx: AnimalBuilderContext, x: number, z = -1.04): Sheep {
    return new Sheep(ctx, x, z).init();
  }

  protected paint(): void {
    this.shadow(1.06, 0.24, '#9a8e5f');
    const head = this.head();
    this.animate(head, sheepHead, 'sheep', 0.46);
    this.legs();
    this.fleece();
  }

  /** Four slender dark legs with hooves layered behind the fluffy wool body. */
  private legs(): void {
    const sheep = this.canvas;
    for (const [lx, shade, lz] of [
      [-0.31, '#584e48', -0.032],
      [0.2, '#584e48', -0.032],
      [-0.19, '#6e6159', 0.004],
      [0.31, '#6e6159', 0.004],
    ] as const) {
      sheep.rect(0.082, 0.37, shade, lx, 0.04, lz, undefined, 0.024);
      sheep.rect(0.09, 0.068, '#3f3a37', lx, 0.01, lz + 0.004, undefined, 0.024);
    }
  }

  /** Soft shaded rim behind a scalloped cream wool cloud torso and ivory puffs. */
  private fleece(): void {
    const sheep = this.canvas;
    sheep.oval(0.18, 0.16, '#e7ddc8', -0.5, 0.62, -0.026, undefined, 0.024);

    const cloud = this.shape(s => {
      s.moveTo(-0.42, 0.46);
      s.bezierCurveTo(-0.56, 0.56, -0.54, 0.78, -0.38, 0.86);
      s.bezierCurveTo(-0.34, 1.0, -0.12, 1.04, 0.02, 0.96);
      s.bezierCurveTo(0.18, 1.05, 0.4, 0.96, 0.44, 0.8);
      s.bezierCurveTo(0.56, 0.72, 0.54, 0.5, 0.38, 0.44);
      s.bezierCurveTo(0.24, 0.34, -0.02, 0.36, -0.14, 0.42);
      s.bezierCurveTo(-0.28, 0.36, -0.4, 0.4, -0.42, 0.46);
      s.closePath();
    });
    sheep.shape(cloud, '#e6dcc7', 0.02, -0.014, 0.03, undefined, 0.024);
    sheep.shape(cloud, '#f5eee0', 0, 0, 0.056, undefined, 0.036);

    for (const [px, py, w, h] of [
      [-0.22, 0.74, 0.32, 0.26],
      [0.06, 0.78, 0.34, 0.26],
      [0.24, 0.62, 0.28, 0.23],
      [-0.08, 0.56, 0.32, 0.23],
    ]) {
      sheep.oval(w, h, '#fbf6eb', px, py, 0.094, undefined, 0.016);
    }
  }

  /** Sculpted cow-family taupe face, floppy blush-lined ears, wool crown, and gentle smile. */
  private head(): PaperDetail {
    const head = this.part('sheep-head', 0.44, 0.78, 0.132);
    const ear = this.shape(s => {
      s.moveTo(0, 0.04);
      s.bezierCurveTo(0.12, 0.08, 0.24, 0.02, 0.26, -0.07);
      s.bezierCurveTo(0.18, -0.14, 0.06, -0.1, 0, -0.02);
      s.closePath();
    });
    for (const side of [-1, 1]) {
      const earGroup = head.child(side * 0.17, 0.09, -0.024, [side, 1, 1], [0, 0, -0.22]);
      earGroup.shape(ear, '#5f534c', 0, 0, 0, undefined, 0.018);
      earGroup.oval(0.13, 0.058, '#e5b5aa', 0.12, -0.02, 0.02, undefined, 0.012);
    }

    const face = this.shape(s => {
      s.moveTo(0, 0.22);
      s.bezierCurveTo(0.19, 0.22, 0.25, 0.08, 0.23, -0.08);
      s.bezierCurveTo(0.2, -0.22, 0.09, -0.25, 0, -0.25);
      s.bezierCurveTo(-0.09, -0.25, -0.2, -0.22, -0.23, -0.08);
      s.bezierCurveTo(-0.25, 0.08, -0.19, 0.22, 0, 0.22);
      s.closePath();
    });
    head.shape(face, '#6d6058', 0, 0, 0.01, undefined, 0.044);

    // Woolly crown tufts perched on top of the forehead.
    head.oval(0.22, 0.16, '#fbf6eb', -0.09, 0.19, 0.056, undefined, 0.02);
    head.oval(0.24, 0.18, CREAM, 0.06, 0.2, 0.056, undefined, 0.02);
    head.oval(0.16, 0.13, '#fbf6eb', 0, 0.15, 0.078, undefined, 0.014);

    head.oval(0.078, 0.046, BLUSH, -0.13, -0.06, 0.056, undefined, 0.012);
    head.oval(0.078, 0.046, BLUSH, 0.13, -0.06, 0.056, undefined, 0.012);
    this.eye(head, -0.088, 0.025, 0.058, 0.04);
    this.eye(head, 0.088, 0.025, 0.058, 0.04);

    head.oval(0.074, 0.05, '#e5b9ad', 0, -0.1, 0.058, undefined, 0.014);
    head.stroke(
      [
        [-0.05, -0.155],
        [0, -0.175],
        [0.05, -0.155],
      ],
      INK,
      0.01,
      0.06,
    );
    return head;
  }
}
