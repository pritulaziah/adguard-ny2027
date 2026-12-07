import type { AnimalBuilderContext } from '../shared';
import { PaperAnimal } from '../paper-animal';
import { birdLift, birdPeck } from '../motions/bird-motion';
import { still } from '../../part-motion';
import { CREAM } from '../../paper/paper-colors';

/** A robin on a flowering branch, clear of the story text. */
export class Bird extends PaperAnimal {
  private constructor(ctx: AnimalBuilderContext, x: number, z = -1.45) {
    super(ctx, 'paper-bird-branch', x, z, 1.05);
  }

  static create(ctx: AnimalBuilderContext, x: number, z = -1.45): Bird {
    return new Bird(ctx, x, z).init();
  }

  protected paint(): void {
    const branch = this.canvas;
    branch.stroke(
      [
        [-0.65, 0],
        [-0.58, 0.78],
        [-0.35, 1.48],
        [0.28, 1.75],
        [0.7, 1.94],
      ],
      '#98755e',
      0.1,
    );
    branch.stroke(
      [
        [-0.4, 1.33],
        [-0.9, 1.61],
        [-1.03, 1.91],
      ],
      '#98755e',
      0.05,
    );
    for (const [px, py] of [
      [-0.96, 1.81],
      [-0.73, 1.61],
      [0.54, 1.88],
      [0.7, 2.02],
    ]) {
      branch.leaf(0.16, 0.32, '#92aa78', px, py, 0.02, [0, 0, -0.6]);
      branch.oval(0.2, 0.19, '#edc3b7', px - 0.07, py, 0.07);
      branch.oval(0.07, 0.07, '#e4c07c', px - 0.07, py, 0.1);
    }
    const bird = this.part('bird', 0, 1.84, 0.08, 0.5);
    bird.oval(0.58, 0.62, '#a78465', 0, 0, 0, undefined, 0.035);
    // A robin's tail is one narrow blade behind the body, angled down and back.
    // It keeps its own depth band, so it never sits inside the body's thickness.
    bird.oval(0.42, 0.13, '#6f5d47', 0.41, -0.03, -0.03, [0, 0, -0.15], 0.012);
    bird.oval(0.36, 0.42, '#d38b6c', -0.12, -0.06, 0.04, undefined, 0.02);
    const head = bird.part('bird-head', -0.14, 0.25, 0);
    head.oval(0.4, 0.37, '#a78465', 0, 0, 0, undefined, 0.03);
    head.cut(
      [
        [-0.16, 0.01],
        [-0.35, -0.07],
        [-0.16, -0.11],
      ],
      '#d1aa62',
      0,
      0,
      0.04,
      undefined,
      0.02,
    );
    this.eye(head, -0.08, 0.02, 0.055, 0.037);
    const wing = bird.part('bird-wing', 0, 0, 0.065);
    wing.shape(
      this.shape(s => {
        s.moveTo(0.04, 0.13);
        s.bezierCurveTo(0.35, 0.1, 0.39, -0.09, 0.25, -0.23);
        s.quadraticCurveTo(0.02, -0.15, 0.04, 0.13);
        s.closePath();
      }),
      '#82765c',
      0,
      0,
      0,
      undefined,
      0.024,
    );
    wing.stroke(
      [
        [0.13, -0.04],
        [0.26, -0.13],
      ],
      CREAM,
      0.018,
      0.03,
    );
    bird.part('bird-foot-left', 0, 0, 0.08).cut(
      [
        [-0.085, -0.27],
        [-0.055, -0.27],
        [-0.055, -0.44],
        [-0.17, -0.5],
        [-0.19, -0.47],
        [-0.085, -0.42],
      ],
      '#765e49',
      0,
      0,
      0,
      undefined,
      0.016,
    );
    bird.part('bird-foot-right', 0, 0, 0.08).cut(
      [
        [0.075, -0.27],
        [0.105, -0.27],
        [0.105, -0.39],
        [0, -0.445],
        [-0.02, -0.415],
        [0.075, -0.37],
      ],
      '#765e49',
      0,
      0,
      0,
      undefined,
      0.016,
    );
    this.animate(bird, still, 'bird');
    this.animate(head, birdPeck, 'bird');
    this.animate(wing, birdLift, 'bird');
  }
}
