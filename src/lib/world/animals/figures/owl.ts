import type { AnimalBuilderContext } from '../shared';
import { PaperAnimal } from '../paper-animal';
import { owlHead } from '../motions/owl-motion';
import { CREAM } from '../../paper/paper-colors';

/** A broad-faced owl on an autumn branch with a gentle head tilt. */
export class Owl extends PaperAnimal {
  private constructor(ctx: AnimalBuilderContext, x: number, z = -1.4) {
    super(ctx, 'paper-owl-branch', x, z, 1.08);
  }

  static create(ctx: AnimalBuilderContext, x: number, z = -1.4): Owl {
    return new Owl(ctx, x, z).init();
  }

  protected paint(): void {
    const branch = this.canvas;
    branch.shape(
      this.shape(s => {
        s.moveTo(0.46, 0);
        s.quadraticCurveTo(0.55, 0.35, 0.55, 0.75);
        s.quadraticCurveTo(0.57, 1.17, 0.34, 1.4);
        s.quadraticCurveTo(0.02, 1.41, -0.45, 1.48);
        s.quadraticCurveTo(-0.72, 1.52, -0.86, 1.69);
        s.quadraticCurveTo(-0.61, 1.57, -0.41, 1.57);
        s.quadraticCurveTo(0.07, 1.52, 0.31, 1.54);
        s.quadraticCurveTo(0.5, 1.55, 0.78, 1.79);
        s.quadraticCurveTo(0.65, 1.55, 0.49, 1.45);
        s.quadraticCurveTo(0.74, 1.06, 0.74, 0.75);
        s.quadraticCurveTo(0.72, 0.28, 0.87, 0);
        s.closePath();
      }),
      '#8b6b54',
      0,
      0,
      -0.015,
      undefined,
      0.045,
    );
    branch.shape(
      this.shape(s => {
        s.moveTo(0.7, 0.01);
        s.quadraticCurveTo(0.6, 0.7, 0.57, 1.15);
        s.quadraticCurveTo(0.79, 0.8, 0.87, 0);
        s.closePath();
      }),
      '#725641',
      0,
      0,
      0.033,
      undefined,
      0.014,
    );
    branch.leaf(0.18, 0.29, '#cba25e', 0.7, 1.65, 0.06, [0, 0, -0.5]);
    branch.leaf(0.17, 0.28, '#b9754d', -0.77, 1.59, 0.06, [0, 0, 0.7]);
    const body = this.part('owl-body', -0.08, 1.78, 0.04, 0.55);
    body.oval(0.74, 0.89, '#967b60', 0, 0, 0, undefined, 0.04);
    body.oval(0.47, 0.62, '#d6bf96', 0, -0.04, 0.05, undefined, 0.025);
    body.oval(0.23, 0.65, '#7a6553', -0.29, -0.03, 0.08, undefined, 0.026);
    body.oval(0.23, 0.65, '#7a6553', 0.29, -0.03, 0.08, undefined, 0.026);
    for (const py of [-0.08, -0.23]) {
      for (const px of [-0.11, 0.11])
        body.stroke(
          [
            [px - 0.04, py + 0.025],
            [px, py - 0.02],
            [px + 0.04, py + 0.025],
          ],
          '#aa8e69',
          0.018,
          0.085,
        );
    }
    const head = body.part('owl-head', 0, 0.43, 0.02);
    head.oval(0.8, 0.59, '#967b60', 0, 0, 0, undefined, 0.038);
    head.cut(
      [
        [-0.37, 0.11],
        [-0.35, 0.42],
        [-0.15, 0.24],
      ],
      '#7a6553',
      0,
      0,
      -0.02,
      undefined,
      0.028,
    );
    head.cut(
      [
        [0.37, 0.11],
        [0.35, 0.42],
        [0.15, 0.24],
      ],
      '#7a6553',
      0,
      0,
      -0.02,
      undefined,
      0.028,
    );
    for (const px of [-0.19, 0.19]) {
      head.oval(0.38, 0.43, CREAM, px, 0.015, 0.045, undefined, 0.022);
      this.eye(head, px, 0.04, 0.08, 0.068, '#d6b464');
    }
    for (const [side, px] of [
      ['left', -0.18],
      ['right', 0.18],
    ] as const) {
      body.part(`owl-foot-${side}`, 0, 0, 0.14).cut(
        [
          [px - 0.02, -0.36],
          [px + 0.02, -0.36],
          [px + 0.02, -0.53],
          [px - 0.11, -0.56],
          [px - 0.12, -0.52],
          [px - 0.02, -0.49],
        ],
        '#b3925e',
        0,
        0,
        0,
        undefined,
        0.018,
      );
    }
    head.cut(
      [
        [-0.065, 0.01],
        [0, -0.12],
        [0.065, 0.01],
      ],
      '#c69e58',
      0,
      0,
      0.105,
      undefined,
      0.024,
    );
    this.animate(head, owlHead, 'owl', 0.5);
  }
}
