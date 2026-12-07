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

/** Cozy countryside flat paper beehive on a timber stand with two hovering paper bees. */
export class Beehive extends PaperAnimal {
  private constructor(ctx: AnimalBuilderContext, x: number, z = -1.04) {
    super(ctx, 'paper-beehive', x, z, 0.96);
  }

  static create(ctx: AnimalBuilderContext, x: number, z = -1.04): Beehive {
    return new Beehive(ctx, x, z).init();
  }

  protected paint(): void {
    const stand = this.canvas;
    this.shadow(0.96, 0.22, '#9a8e5f');

    // Thin paper stand, box faces, seams, and details occupy separate depth bands.
    for (const x of [-0.28, 0.28]) {
      stand.rect(0.08, 0.25, '#876646', x, 0.02, -0.03, undefined, 0.02);
    }
    stand.rect(0.74, 0.06, '#9d7955', 0, 0.26, -0.006, undefined, 0.028);
    for (const [y, color] of [
      [0.32, '#e3be63'],
      [0.54, '#ecd077'],
      [0.76, '#e5c368'],
    ] as const) {
      stand.rect(0.62, 0.2, color, 0, y, 0.024, undefined, 0.028);
    }
    for (const y of [0.52, 0.74, 0.96]) {
      stand.rect(0.64, 0.018, '#c59c48', 0, y, 0.054, undefined, 0.008);
    }
    stand.oval(0.16, 0.1, '#4c3a2b', 0, 0.42, 0.064, undefined, 0.01);
    stand.rect(0.28, 0.032, '#b58d52', 0, 0.34, 0.076, undefined, 0.01);
    for (const side of [-1, 1]) {
      stand.rect(0.09, 0.03, '#a78048', side * 0.26, 0.635, 0.064, undefined, 0.01);
    }
    stand.oval(0.09, 0.11, '#d99a3a', 0, 0.85, 0.064, undefined, 0.01);
    stand.oval(0.04, 0.05, '#f6dfa0', -0.015, 0.87, 0.076, undefined, 0.006);

    // A flat cream gable behind a sage paper roof, as in the earlier hive.
    const roof = this.part('beehive-roof', 0, 0.986, 0);
    roof.cut(
      [
        [-0.34, 0],
        [0, 0.2],
        [0.34, 0],
      ],
      CREAM,
      0,
      0,
      -0.002,
      undefined,
      0.024,
    );
    roof.shape(
      this.shape(s => {
        s.moveTo(-0.44, -0.025);
        s.lineTo(0, 0.26);
        s.lineTo(0.44, -0.025);
        s.lineTo(0.41, -0.07);
        s.lineTo(0, 0.19);
        s.lineTo(-0.41, -0.07);
        s.closePath();
      }),
      '#6a8f6a',
      0,
      0,
      0.024,
      undefined,
      0.018,
    );

    // Small meadow blooms tucked next to the timber stand.
    for (const [fx, col] of [
      [-0.46, CREAM],
      [0.47, '#f2c74e'],
    ] as const) {
      stand.rect(0.02, 0.2, '#739459', fx, 0.02, 0.09, undefined, 0.014);
      stand.oval(0.11, 0.11, col, fx, 0.23, 0.106, undefined, 0.012);
      stand.oval(0.05, 0.05, '#d6973e', fx, 0.23, 0.12, undefined, 0.01);
    }

    // Two paper bees hovering lazily near the hive.
    const leftBee = this.part('paper-bee', -0.52, 0.94, 0.14, [1, 1, 1]);
    leftBee.group.userData.beeSide = -1;
    paintBee(leftBee);
    const rightBee = this.part('paper-bee', 0.5, 0.74, 0.14, [-1, 1, 1]);
    rightBee.group.userData.beeSide = 1;
    paintBee(rightBee);

    this.animate(roof, still, 'beehive');
    this.animate(leftBee, beeOrbit, 'beehive');
    this.animate(rightBee, beeOrbit, 'beehive');
  }
}
