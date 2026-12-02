import type { AnimalBuilderContext } from '../shared';
import { PaperAnimal } from '../paper-animal';
import { squirrelAcorn } from '../motions/squirrel-motion';
import { still } from '../../part-motion';
import { CREAM } from '../../paper/paper-colors';

/** A rust-coloured squirrel holding an acorn, with a tall curled tail. */
export class Squirrel extends PaperAnimal {
  private constructor(ctx: AnimalBuilderContext, x: number, z = -1.02) {
    super(ctx, 'paper-squirrel', x, z, 0.62);
  }

  static create(ctx: AnimalBuilderContext, x: number, z = -1.02): Squirrel {
    return new Squirrel(ctx, x, z).init();
  }

  protected paint(): void {
    const squirrel = this.canvas;
    this.shadow(1.12, 0.27, '#876d5d');
    const body = this.part('squirrel-body', -0.1, 0.41, 0.02);
    body.oval(0.48, 0.7, '#c18050', 0, 0, 0, undefined, 0.038);
    // The fixed tail root overlaps the torso behind its front paper layers.
    const tail = body.child(0.1, -0.16, -0.066);
    tail.shape(
      this.shape(s => {
        s.moveTo(-0.04, 0.14);
        s.bezierCurveTo(0.94, 0.05, 1.04, 1.37, 0.54, 1.55);
        s.bezierCurveTo(0.09, 1.69, -0.04, 1.13, 0.3, 1.04);
        s.bezierCurveTo(0.64, 0.99, 0.57, 0.43, -0.02, 0.36);
        s.closePath();
      }),
      '#b96f44',
      0,
      -0.25,
      0,
      undefined,
      0.04,
    );
    // A raised warm face follows the curl, leaving a shaded outer fold.
    tail.shape(
      this.shape(s => {
        s.moveTo(0.03, 0.23);
        s.bezierCurveTo(0.79, 0.2, 0.94, 1.34, 0.53, 1.5);
        s.bezierCurveTo(0.17, 1.62, 0.05, 1.18, 0.31, 1.09);
        s.bezierCurveTo(0.72, 1.03, 0.62, 0.42, 0.03, 0.31);
        s.closePath();
      }),
      '#cc8753',
      0,
      -0.25,
      0.042,
      undefined,
      0.022,
    );
    body.oval(0.25, 0.48, CREAM, -0.08, 0.03, 0.045, undefined, 0.02);
    body.oval(0.31, 0.12, '#b96f44', 0, -0.3, 0.06, undefined, 0.026);
    // Ears belong to the head outline, with no overlapping paper edges.
    const head = body.child(-0.07, 0.52, 0.045);
    head.shape(
      this.shape(s => {
        s.moveTo(-0.22, -0.03);
        s.quadraticCurveTo(-0.24, 0.08, -0.18, 0.14);
        s.lineTo(-0.22, 0.35);
        s.lineTo(-0.07, 0.19);
        s.quadraticCurveTo(0, 0.22, 0.06, 0.18);
        s.lineTo(0.1, 0.33);
        s.lineTo(0.17, 0.14);
        s.quadraticCurveTo(0.27, 0.02, 0.18, -0.13);
        s.quadraticCurveTo(0.03, -0.24, -0.15, -0.14);
        s.closePath();
      }),
      '#c18050',
      0,
      0,
      0,
      undefined,
      0.03,
    );
    head.oval(0.26, 0.14, '#e6c49a', -0.18, -0.09, 0.05, undefined, 0.022);
    head.oval(0.08, 0.06, '#4e4940', -0.3, -0.06, 0.075, undefined, 0.014);
    this.eye(head, -0.13, 0.04, 0.065, 0.035);
    // The paw and acorn move as one cut, in front of the muzzle at every height.
    const acorn = body.part('squirrel-acorn', -0.16, -0.01, 0.14);
    acorn.oval(0.18, 0.23, '#ab7d4d', -0.1, 0.08, 0, undefined, 0.026);
    acorn.oval(0.22, 0.09, '#795e41', -0.1, 0.17, 0.03, undefined, 0.02);
    acorn.oval(0.19, 0.1, '#c98c5e', 0.02, 0, 0.054, undefined, 0.022);
    this.animate(body, still, 'squirrel', 0.64);
    this.animate(acorn, squirrelAcorn, 'squirrel');
  }
}
