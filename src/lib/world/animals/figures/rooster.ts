import type { PaperDetail } from '../../paper/paper-detail';
import { BLUSH, CREAM, GOLD } from '../../paper/paper-colors';
import { roosterHead } from '../motions/rooster-motion';
import { PaperAnimal } from '../paper-animal';
import type { AnimalBuilderContext } from '../shared';

/** Small proud summer farm rooster with layered curved tail plumes and scalloped chest strokes. */
export class Rooster extends PaperAnimal {
  private constructor(ctx: AnimalBuilderContext, x: number, z = -1.02) {
    super(ctx, 'paper-rooster', x, z, 0.72);
  }

  static create(ctx: AnimalBuilderContext, x: number, z = -1.02): Rooster {
    return new Rooster(ctx, x, z).init();
  }

  protected paint(): void {
    this.shadow(0.84, 0.22, '#9a8e5f');
    const head = this.head();
    this.animate(head, roosterHead, 'rooster', 0.44);
    this.tailPlumes();
    this.legs();
    this.body();
  }

  /** Three layered curved tail feathers in deep teal, warm russet, and ochre. */
  private tailPlumes(): void {
    const rooster = this.canvas;
    const plumes: Array<[string, number, number, number]> = [
      ['#4b6b68', -0.064, 0.06, 0.04],
      ['#b25d49', -0.042, 0.0, 0.0],
      ['#d8a34c', -0.02, -0.04, -0.05],
    ];
    for (const [color, z, dx, dy] of plumes) {
      const feather = this.shape(s => {
        s.moveTo(0.18 + dx, 0.44 + dy);
        s.bezierCurveTo(0.46 + dx, 0.62 + dy, 0.62 + dx, 0.92 + dy, 0.46 + dx, 1.04 + dy);
        s.bezierCurveTo(0.38 + dx, 0.96 + dy, 0.36 + dx, 0.78 + dy, 0.14 + dx, 0.62 + dy);
        s.closePath();
      });
      rooster.shape(feather, color, 0, 0, z, undefined, 0.018);
    }
  }

  /** Slender ochre legs and splayed toes seated inside the ground shadow. */
  private legs(): void {
    const rooster = this.canvas;
    for (const [lx, col, lz] of [
      [-0.08, '#b58238', -0.026],
      [0.08, '#cf9944', 0.004],
    ] as const) {
      rooster.cut(
        [
          [lx - 0.02, 0.32],
          [lx + 0.02, 0.32],
          [lx + 0.02, 0.05],
          [lx + 0.09, 0.03],
          [lx + 0.08, 0.01],
          [lx - 0.12, 0.02],
          [lx - 0.12, 0.05],
          [lx - 0.02, 0.06],
        ],
        col,
        0,
        0,
        lz,
        undefined,
        0.018,
      );
    }
  }

  /** Plump cream-buff body with shaded rim, scalloped breast marks, and layered wing. */
  private body(): void {
    const rooster = this.canvas;
    const torso = this.shape(s => {
      s.moveTo(-0.34, 0.56);
      s.bezierCurveTo(-0.38, 0.32, -0.18, 0.24, 0.1, 0.28);
      s.bezierCurveTo(0.32, 0.32, 0.44, 0.5, 0.38, 0.66);
      s.quadraticCurveTo(0.12, 0.62, -0.12, 0.74);
      s.quadraticCurveTo(-0.3, 0.72, -0.34, 0.56);
      s.closePath();
    });
    rooster.shape(torso, '#dfd5c0', 0.016, -0.012, 0.024, undefined, 0.022);
    rooster.shape(torso, '#f1e7d3', 0, 0, 0.048, undefined, 0.036);

    // Delicate owl-style feather chevrons across the lower breast.
    for (const [cx, cy] of [
      [-0.22, 0.42],
      [-0.1, 0.36],
    ]) {
      rooster.stroke(
        [
          [cx - 0.04, cy + 0.02],
          [cx, cy - 0.018],
          [cx + 0.04, cy + 0.02],
        ],
        '#c7b495',
        0.014,
        0.088,
      );
    }

    const wing = this.shape(s => {
      s.moveTo(-0.12, 0.56);
      s.bezierCurveTo(0.06, 0.62, 0.24, 0.54, 0.28, 0.4);
      s.bezierCurveTo(0.14, 0.32, -0.08, 0.36, -0.16, 0.48);
      s.closePath();
    });
    rooster.shape(wing, '#c47a4b', 0, 0, 0.086, undefined, 0.02);
    rooster.oval(0.24, 0.11, '#d99c58', 0.06, 0.48, 0.108, [0, 0, -0.14], 0.014);
    rooster.stroke(
      [
        [-0.02, 0.47],
        [0.14, 0.43],
      ],
      CREAM,
      0.014,
      0.124,
    );
  }

  /** Scalloped neck ruff, crimson comb, wattle, amber eye, and golden beak facing left. */
  private head(): PaperDetail {
    const head = this.part('rooster-head', -0.22, 0.78, 0.128);

    const comb = this.shape(s => {
      s.moveTo(-0.08, 0.16);
      s.bezierCurveTo(-0.1, 0.3, 0.0, 0.34, 0.04, 0.24);
      s.bezierCurveTo(0.08, 0.36, 0.2, 0.34, 0.18, 0.2);
      s.bezierCurveTo(0.24, 0.26, 0.28, 0.16, 0.16, 0.08);
      s.closePath();
    });
    head.shape(comb, '#be5343', 0, 0, -0.022, undefined, 0.02);
    head.oval(0.09, 0.12, '#be5343', -0.12, -0.03, -0.02, undefined, 0.018);

    const neck = this.shape(s => {
      s.moveTo(-0.14, -0.16);
      s.bezierCurveTo(-0.18, 0.02, -0.14, 0.2, 0.02, 0.22);
      s.bezierCurveTo(0.16, 0.22, 0.2, 0.06, 0.16, -0.14);
      s.quadraticCurveTo(0.08, -0.22, 0, -0.16);
      s.quadraticCurveTo(-0.08, -0.22, -0.14, -0.16);
      s.closePath();
    });
    head.shape(neck, CREAM, 0, 0, 0, undefined, 0.042);

    head.cut(
      [
        [-0.12, 0.08],
        [-0.27, 0.02],
        [-0.12, -0.02],
      ],
      GOLD,
      0,
      0,
      0.044,
      undefined,
      0.02,
    );
    head.oval(0.072, 0.044, BLUSH, 0.02, 0.01, 0.044, undefined, 0.012);
    this.eye(head, -0.035, 0.08, 0.046, 0.038);
    return head;
  }
}
