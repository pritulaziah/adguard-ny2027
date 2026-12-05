import type { PaperDetail } from '../../paper/paper-detail';
import { BLUSH, CREAM } from '../../paper/paper-colors';
import { storkHead, storkWing } from '../motions/stork-motion';
import { PaperAnimal } from '../paper-animal';
import type { AnimalBuilderContext } from '../shared';

/** Graceful white summer stork standing by the river with dark wingtips and coral beak. */
export class Stork extends PaperAnimal {
  private constructor(ctx: AnimalBuilderContext, x: number, z = -1.04) {
    super(ctx, 'paper-stork', x, z, 0.9);
  }

  static create(ctx: AnimalBuilderContext, x: number, z = -1.04): Stork {
    return new Stork(ctx, x, z).init();
  }

  protected paint(): void {
    this.shadow(0.76, 0.22, '#9a8e5f');
    const head = this.head();
    this.animate(head, storkHead, 'stork', 0.46);
    this.legs();
    this.body();
    this.wing();
  }

  /** Slender coral-red legs and webbed toes seated inside the summer shadow. */
  private legs(): void {
    const stork = this.canvas;
    // Far leg slightly angled back for a natural wading stance.
    stork.rect(0.036, 0.56, '#b55f4d', 0.06, 0.05, -0.028, [0, 0, -0.08], 0.018);
    stork.oval(0.14, 0.044, '#b55f4d', 0.02, 0.04, -0.028, undefined, 0.018);

    // Near standing leg with a tiny knee joint accent.
    stork.rect(0.038, 0.58, '#d1735d', -0.05, 0.05, 0.002, undefined, 0.02);
    stork.oval(0.058, 0.054, '#d1735d', -0.05, 0.34, 0.004, undefined, 0.018);
    stork.oval(0.15, 0.046, '#d1735d', -0.09, 0.04, 0.002, undefined, 0.02);
  }

  /** Teardrop cream-white plumage body with shaded rim and dark charcoal tail feathers. */
  private body(): void {
    const stork = this.canvas;
    const tail = this.shape(s => {
      s.moveTo(0.22, 0.68);
      s.lineTo(0.56, 0.52);
      s.quadraticCurveTo(0.54, 0.66, 0.36, 0.78);
      s.closePath();
    });
    stork.shape(tail, '#46525c', 0, 0, -0.024, undefined, 0.02);

    const torso = this.shape(s => {
      s.moveTo(-0.34, 0.78);
      s.bezierCurveTo(-0.32, 0.58, -0.08, 0.54, 0.16, 0.6);
      s.bezierCurveTo(0.34, 0.64, 0.42, 0.76, 0.36, 0.88);
      s.bezierCurveTo(0.2, 0.96, -0.08, 0.96, -0.26, 0.92);
      s.quadraticCurveTo(-0.34, 0.88, -0.34, 0.78);
      s.closePath();
    });
    stork.shape(torso, '#e4dccb', 0.015, -0.012, 0.024, undefined, 0.024);
    stork.shape(torso, '#f5efe2', 0, 0, 0.05, undefined, 0.036);
  }

  /** Layered folded wing with cream upper coverts and slate-charcoal flight feathers. */
  private wing(): void {
    const wing = this.part('stork-wing', -0.08, 0.82, 0.09);
    const darkTips = this.shape(s => {
      s.moveTo(0.02, 0.04);
      s.bezierCurveTo(0.24, 0.06, 0.44, -0.06, 0.54, -0.24);
      s.bezierCurveTo(0.36, -0.26, 0.14, -0.22, -0.04, -0.1);
      s.closePath();
    });
    wing.shape(darkTips, '#4a5762', 0, 0, 0, undefined, 0.02);

    const coverts = this.shape(s => {
      s.moveTo(-0.1, 0.04);
      s.bezierCurveTo(0.08, 0.1, 0.28, 0.04, 0.36, -0.08);
      s.bezierCurveTo(0.2, -0.15, -0.02, -0.15, -0.14, -0.05);
      s.closePath();
    });
    wing.shape(coverts, '#ede5d5', 0, 0, 0.022, undefined, 0.02);
    wing.stroke(
      [
        [0.14, -0.08],
        [0.36, -0.16],
      ],
      CREAM,
      0.014,
      0.044,
    );
    this.animate(wing, storkWing, 'stork');
  }

  /** Graceful S-curved neck, rounded white head, amber sparkle eye, and long coral beak. */
  private head(): PaperDetail {
    const head = this.part('stork-head', -0.22, 0.86, 0.092);
    const neckAndHead = this.shape(s => {
      s.moveTo(-0.1, -0.06);
      s.bezierCurveTo(-0.18, 0.1, -0.08, 0.28, -0.14, 0.44);
      s.bezierCurveTo(-0.18, 0.56, -0.04, 0.64, 0.08, 0.58);
      s.bezierCurveTo(0.18, 0.52, 0.16, 0.38, 0.06, 0.32);
      s.bezierCurveTo(0.02, 0.2, 0.1, 0.04, 0.08, -0.06);
      s.closePath();
    });
    head.shape(neckAndHead, '#f7f1e5', 0, 0, 0, undefined, 0.042);

    const beak = this.shape(s => {
      s.moveTo(-0.1, 0.52);
      s.lineTo(-0.5, 0.43);
      s.lineTo(-0.1, 0.43);
      s.closePath();
    });
    head.shape(beak, '#d47159', 0, 0, 0.044, undefined, 0.02);
    head.oval(0.072, 0.044, BLUSH, 0.02, 0.43, 0.044, undefined, 0.012);
    this.eye(head, -0.035, 0.495, 0.046, 0.036);
    return head;
  }
}
