import type { AnimalBuilderContext } from '../shared';
import { PaperAnimal } from '../paper-animal';
import { beeOrbit } from '../motions/beehive-motion';
import { still } from '../../part-motion';
import { CREAM } from '../../paper/paper-colors';
import type { PaperNode } from '../../paper/paper-node';

function paintBee(bee: PaperNode): void {
  bee.oval(0.15, 0.1, '#f3ca4d', 0, 0, 0, undefined, 0.024);
  for (const sx of [-0.028, 0.022]) {
    bee.cut(
      [
        [sx - 0.012, -0.048],
        [sx + 0.012, -0.048],
        [sx + 0.012, 0.048],
        [sx - 0.012, 0.048],
      ],
      '#3f3730',
      0,
      0,
      0.026,
      undefined,
      0.008,
    );
  }
  bee.oval(0.026, 0.026, '#2f2822', 0.048, 0.012, 0.026, undefined, 0.01);
  // Both wings sit behind the body in their own depth layers. A wing in front
  // of the body cut through the stripes, and the cut moved with the float.
  bee.oval(0.08, 0.11, '#f7f4e9', -0.025, 0.072, -0.034, undefined, 0.008);
  bee.oval(0.065, 0.095, '#ece8d8', 0.03, 0.062, -0.02, undefined, 0.008);
}

/** Cozy countryside wooden beehive on a timber stand with two hovering paper bees. */
export class Beehive extends PaperAnimal {
  private constructor(ctx: AnimalBuilderContext, x: number, z = -1.04) {
    super(ctx, 'paper-beehive', x, z, 0.96);
  }

  static create(ctx: AnimalBuilderContext, x: number, z = -1.04): Beehive {
    return new Beehive(ctx, x, z).init();
  }

  protected paint(): void {
    const stand = this.canvas;
    this.shadow(0.96, 0.54, '#9a8e5f');

    // Four timber legs (back and front pairs) supporting a full-depth shelf.
    for (const [lz, shade] of [
      [-0.165, '#73553a'],
      [0.09, '#876646'],
    ] as const) {
      for (const lx of [-0.27, 0.27]) {
        stand.rect(0.075, 0.24, shade, lx, 0.02, lz, undefined, 0.075);
      }
    }
    stand.rect(0.74, 0.06, '#9d7955', 0, 0.26, -0.2, undefined, 0.4);

    // Three stacked 2.5D honey boxes with full-depth wrap-around seams and a
    // wooden cornice under the gable, so side angles show solid timber depth.
    const tiers: Array<[number, string]> = [
      [0.32, '#e3be63'],
      [0.54, '#ecd077'],
      [0.76, '#e5c368'],
    ];
    for (const [ty, color] of tiers) {
      stand.rect(0.62, 0.2, color, 0, ty, -0.18, undefined, 0.36);
    }
    for (const seamY of [0.52, 0.74]) {
      stand.rect(0.64, 0.02, '#c59c48', 0, seamY, -0.19, undefined, 0.38);
    }
    stand.rect(0.62, 0.026, '#9d7955', 0, 0.96, -0.19, undefined, 0.38);

    // Dark arched entrance slot and projecting wooden landing porch in front.
    stand.oval(0.16, 0.1, '#4c3a2b', 0, 0.42, 0.182, undefined, 0.008);
    stand.rect(0.28, 0.036, '#b58d52', 0, 0.34, 0.192, undefined, 0.055);

    // Decorative front handles and a golden honey-drop emblem on the upper box.
    for (const side of [-1, 1]) {
      stand.rect(0.09, 0.032, '#a78048', side * 0.26, 0.635, 0.182, undefined, 0.014);
    }
    stand.oval(0.09, 0.11, '#d99a3a', 0, 0.85, 0.182, undefined, 0.01);
    stand.oval(0.04, 0.05, '#f6dfa0', -0.015, 0.87, 0.194, undefined, 0.006);

    // Full-depth 2.5D gable roof: cream gable matches the box depth, while the
    // dark timber slopes and ridge cap overhang both front and back eaves.
    const roof = this.part('beehive-roof', 0, 0.986, 0);
    roof.cut(
      [
        [-0.31, 0],
        [0, 0.192],
        [0.31, 0],
      ],
      CREAM,
      0,
      0,
      -0.18,
      undefined,
      0.36,
    );
    roof.shape(
      this.shape(s => {
        s.moveTo(-0.46, -0.022);
        s.lineTo(0, 0.262);
        s.lineTo(0.46, -0.022);
        s.lineTo(0.43, -0.072);
        s.lineTo(0, 0.194);
        s.lineTo(-0.43, -0.072);
        s.closePath();
      }),
      '#795337',
      0,
      0,
      -0.24,
      undefined,
      0.48,
    );
    roof.shape(
      this.shape(s => {
        s.moveTo(-0.135, 0.212);
        s.lineTo(0, 0.292);
        s.lineTo(0.135, 0.212);
        s.lineTo(0.12, 0.19);
        s.lineTo(0, 0.264);
        s.lineTo(-0.12, 0.19);
        s.closePath();
      }),
      '#63422b',
      0,
      0,
      -0.245,
      undefined,
      0.49,
    );

    // Small meadow blooms tucked next to the timber stand.
    for (const [fx, col] of [
      [-0.46, CREAM],
      [0.47, '#f2c74e'],
    ] as const) {
      stand.rect(0.02, 0.2, '#739459', fx, 0.02, 0.15, undefined, 0.014);
      stand.oval(0.11, 0.11, col, fx, 0.23, 0.166, undefined, 0.012);
      stand.oval(0.05, 0.05, '#d6973e', fx, 0.23, 0.18, undefined, 0.01);
    }

    // Two paper bees hovering lazily near the hive.
    const leftBee = this.part('paper-bee', -0.52, 0.94, 0.24, [1, 1, 1]);
    leftBee.group.userData.beeSide = -1;
    paintBee(leftBee);
    const rightBee = this.part('paper-bee', 0.5, 0.74, 0.24, [-1, 1, 1]);
    rightBee.group.userData.beeSide = 1;
    paintBee(rightBee);

    this.animate(roof, still, 'beehive', 0.42);
    this.animate(leftBee, beeOrbit, 'beehive');
    this.animate(rightBee, beeOrbit, 'beehive');
  }
}
