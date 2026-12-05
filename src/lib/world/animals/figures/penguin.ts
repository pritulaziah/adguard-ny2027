import type { PaperDetail } from '../../paper/paper-detail';
import { BLUSH, CREAM, GOLD } from '../../paper/paper-colors';
import { penguinHead, penguinWing } from '../motions/penguin-motion';
import { PaperAnimal } from '../paper-animal';
import type { AnimalBuilderContext } from '../shared';

/** Compact winter paper penguin in soft slate plumage with a heart face patch and sparkle eyes. */
export class Penguin extends PaperAnimal {
  private constructor(ctx: AnimalBuilderContext, x: number, z = -1.04) {
    super(ctx, 'paper-penguin', x, z, 0.8);
  }

  static create(ctx: AnimalBuilderContext, x: number, z = -1.04): Penguin {
    return new Penguin(ctx, x, z).init();
  }

  protected paint(): void {
    this.shadow(0.8, 0.24, '#849099');
    const head = this.head();
    this.animate(head, penguinHead, 'penguin', 0.44);
    this.feet();
    this.body();
    this.wings();
  }

  /** Two rounded ochre feet resting inside the snow shadow. */
  private feet(): void {
    const penguin = this.canvas;
    for (const side of [-1, 1]) {
      penguin.oval(0.17, 0.08, '#da8e47', side * 0.13, 0.048, -0.024, [0, 0, side * -0.08], 0.022);
    }
  }

  /** Teardrop slate torso with soft rim shading, cream belly, and warm gold throat band. */
  private body(): void {
    const penguin = this.canvas;
    const torso = this.shape(s => {
      s.moveTo(-0.32, 0.14);
      s.bezierCurveTo(-0.39, 0.44, -0.31, 0.8, 0, 0.88);
      s.bezierCurveTo(0.31, 0.8, 0.39, 0.44, 0.32, 0.14);
      s.quadraticCurveTo(0, 0.05, -0.32, 0.14);
      s.closePath();
    });
    penguin.shape(torso, '#455563', 0.015, -0.01, -0.022, undefined, 0.02);
    penguin.shape(torso, '#546674', 0, 0, 0, undefined, 0.042);

    const belly = this.shape(s => {
      s.moveTo(-0.22, 0.16);
      s.bezierCurveTo(-0.26, 0.42, -0.2, 0.72, 0, 0.76);
      s.bezierCurveTo(0.2, 0.72, 0.26, 0.42, 0.22, 0.16);
      s.quadraticCurveTo(0, 0.1, -0.22, 0.16);
      s.closePath();
    });
    penguin.shape(belly, '#e3e7e6', 0.012, -0.008, 0.044, undefined, 0.014);
    penguin.shape(belly, CREAM, 0, 0, 0.06, undefined, 0.02);

    const throat = this.shape(s => {
      s.moveTo(-0.18, 0.75);
      s.quadraticCurveTo(0, 0.83, 0.18, 0.75);
      s.quadraticCurveTo(0.13, 0.65, 0, 0.63);
      s.quadraticCurveTo(-0.13, 0.65, -0.18, 0.75);
      s.closePath();
    });
    penguin.shape(throat, GOLD, 0, 0, 0.082, undefined, 0.014);
  }

  /** Static left flipper and animated right flipper. */
  private wings(): void {
    const flipper = this.shape(s => {
      s.moveTo(0, 0.04);
      s.bezierCurveTo(0.14, 0.02, 0.22, -0.18, 0.16, -0.4);
      s.bezierCurveTo(0.1, -0.45, 0.01, -0.32, -0.02, -0.1);
      s.closePath();
    });
    const left = this.canvas.child(-0.28, 0.66, -0.026, [-1, 1, 1], [0, 0, 0.14]);
    left.shape(flipper, '#455563', 0, 0, 0, undefined, 0.02);

    const right = this.part('penguin-wing', 0.28, 0.66, 0.098, 1, [0, 0, -0.1]);
    right.shape(flipper, '#5d707f', 0, 0, 0, undefined, 0.02);
    this.animate(right, penguinWing, 'penguin');
  }

  /** Sculpted cheeked head with one smooth heart cream face patch, blush, and sparkle eyes. */
  private head(): PaperDetail {
    const head = this.part('penguin-head', 0, 0.94, 0.102);
    const crown = this.shape(s => {
      s.moveTo(0, 0.23);
      s.bezierCurveTo(0.21, 0.23, 0.29, 0.08, 0.27, -0.08);
      s.bezierCurveTo(0.24, -0.2, 0.11, -0.22, 0, -0.22);
      s.bezierCurveTo(-0.11, -0.22, -0.24, -0.2, -0.27, -0.08);
      s.bezierCurveTo(-0.29, 0.08, -0.21, 0.23, 0, 0.23);
      s.closePath();
    });
    head.shape(crown, '#546674', 0, 0, 0, undefined, 0.042);

    const heartFace = this.shape(s => {
      s.moveTo(0, 0.04);
      s.bezierCurveTo(0.08, 0.14, 0.22, 0.11, 0.22, -0.03);
      s.bezierCurveTo(0.22, -0.15, 0.1, -0.2, 0, -0.19);
      s.bezierCurveTo(-0.1, -0.2, -0.22, -0.15, -0.22, -0.03);
      s.bezierCurveTo(-0.22, 0.11, -0.08, 0.14, 0, 0.04);
      s.closePath();
    });
    head.shape(heartFace, CREAM, 0, 0, 0.044, undefined, 0.016);

    head.oval(0.08, 0.046, BLUSH, -0.15, -0.075, 0.062, undefined, 0.012);
    head.oval(0.08, 0.046, BLUSH, 0.15, -0.075, 0.062, undefined, 0.012);
    this.eye(head, -0.095, 0.025, 0.062, 0.038);
    this.eye(head, 0.095, 0.025, 0.062, 0.038);

    const beak = this.shape(s => {
      s.moveTo(-0.072, -0.02);
      s.quadraticCurveTo(0, 0.01, 0.072, -0.02);
      s.quadraticCurveTo(0.028, -0.095, 0, -0.125);
      s.quadraticCurveTo(-0.028, -0.095, -0.072, -0.02);
      s.closePath();
    });
    head.shape(beak, '#df934a', 0, 0, 0.064, undefined, 0.02);
    return head;
  }
}
