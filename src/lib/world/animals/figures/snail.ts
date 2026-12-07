import type { PaperSpot } from '../../scene-context';
import type { AnimalBuilderContext } from '../shared';
import { PaperAnimal } from '../paper-animal';
import { snailCrawl } from '../motions/snail-motion';
import {
  CREAM,
  INK,
  SNAIL_BODY,
  SNAIL_SHELL,
  SNAIL_SHELL_OCHRE,
  SNAIL_SHELL_CHESTNUT,
  SNAIL_SPIRAL,
} from '../../paper/paper-colors';

export type SnailShell = 'terracotta' | 'ochre' | 'chestnut';
const SHELLS = { terracotta: SNAIL_SHELL, ochre: SNAIL_SHELL_OCHRE, chestnut: SNAIL_SHELL_CHESTNUT };

/** A small ground decoration: one moving paper mesh and no figure control. */
export class Snail extends PaperAnimal {
  private readonly shell: SnailShell;

  private constructor(ctx: AnimalBuilderContext, at: PaperSpot & { shell?: SnailShell }) {
    super(ctx, 'paper-snail', at.x, at.z ?? 0.6, at.scale ?? 0.65);
    this.shell = at.shell ?? 'terracotta';
  }

  static create(ctx: AnimalBuilderContext, at: PaperSpot & { shell?: SnailShell }): Snail {
    return new Snail(ctx, at).init();
  }

  protected paint(): void {
    const snail = this.part('snail-crawl');
    const foot = this.shape(s => {
      s.moveTo(-0.37, 0.025);
      s.quadraticCurveTo(-0.31, 0.13, -0.13, 0.12);
      s.lineTo(0.18, 0.11);
      s.quadraticCurveTo(0.17, 0.26, 0.28, 0.26);
      s.quadraticCurveTo(0.39, 0.27, 0.36, 0.15);
      s.quadraticCurveTo(0.34, 0.065, 0.39, 0.04);
      s.quadraticCurveTo(0.04, -0.015, -0.37, 0.025);
      s.closePath();
    });
    snail.shape(foot, SNAIL_BODY, 0, 0, 0, undefined, 0.012);
    for (const [x, tip] of [
      [0.24, 0.21],
      [0.31, 0.35],
    ]) {
      snail.stroke(
        [
          [x, 0.21],
          [tip, 0.34],
        ],
        SNAIL_BODY,
        0.021,
        0.014,
      );
      snail.oval(0.035, 0.035, INK, tip, 0.34, 0.028, undefined, 0.008);
    }
    snail.oval(0.39, 0.37, SHELLS[this.shell], -0.08, 0.24, 0.04, undefined, 0.016);
    const spiral: Array<[number, number]> = [];
    for (let step = 0; step <= 36; step++) {
      const angle = (step / 36) * Math.PI * 3.6;
      const radius = 0.145 * (1 - step / 40);
      spiral.push([-0.08 + Math.cos(angle) * radius, 0.24 + Math.sin(angle) * radius]);
    }
    snail.stroke(spiral, SNAIL_SPIRAL, 0.024, 0.058);
    snail.oval(0.04, 0.04, CREAM, -0.075, 0.24, 0.072, undefined, 0.006);
    this.animate(snail, snailCrawl);
  }
}
