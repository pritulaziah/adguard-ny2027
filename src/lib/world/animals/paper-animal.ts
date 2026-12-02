import type * as THREE from 'three';
import type { Interaction } from '../../content/i18n';
import type { PaperDetail } from '../paper/paper-detail';
import { shapeFrom } from '../paper/paper-geometry';
import type { PaperNode, ShapeScale } from '../paper/paper-node';
import type { PartMotion } from '../part-motion';
import { addGroundShadow, addSparkleEye, addStaticSparkleEye, type AnimalBuilderContext } from './shared';

/**
 * One figure of the paper world. The base owns the figure detail, the ground
 * shadow, the sparkle eyes, and the motion registration. A subclass paints the
 * paper shapes of its figure in `paint`, and the base runs that once from this
 * constructor: a figure cannot exist half painted, and a second paint has no
 * way to happen.
 *
 * A subclass must not declare instance fields. `paint` runs from `super(...)`,
 * before any subclass field initializer, so such a field would still be
 * undefined there. Pass the value to `super`, or keep it local to `paint`.
 */
export abstract class PaperAnimal {
  /** The finished figure. */
  readonly detail: PaperDetail;
  /**
   * The static shapes of this figure. It is a `PaperNode`, so the group and the
   * parts stay out of reach: a subclass adds paper without moving the internals.
   */
  protected readonly canvas: PaperNode;

  protected constructor(
    protected readonly ctx: AnimalBuilderContext,
    name: string,
    x: number,
    z: number,
    scale: number,
    /** The interaction key of the whole figure. `animate` uses it by default. */
    protected readonly key?: Interaction,
  ) {
    this.detail = ctx.detail(name, { x, z, scale });
    this.canvas = this.detail;
    this.paint();
  }

  /** Adds the shapes of this figure. The base calls it once, while constructing. */
  protected abstract paint(): void;

  /** Adds a movable part with its own mesh, so a motion can move it alone. */
  protected part(
    name: string,
    x = 0,
    y = 0,
    z = 0,
    scale: ShapeScale = 1,
    rotate?: [number, number, number],
  ): PaperDetail {
    return this.detail.part(name, x, y, z, scale, rotate);
  }

  /** Creates one closed outline from a set of draw calls. */
  protected shape(draw: (shape: THREE.Shape) => void): THREE.Shape {
    return shapeFrom(draw);
  }

  /** Adds the soft ellipse under the figure. */
  protected shadow(width: number, depth = 0.28, color = '#767a75'): void {
    addGroundShadow(this.detail, width, depth, color);
  }

  /** Adds one eye with a white sparkle. */
  protected eye(parent: PaperNode, x: number, y: number, z: number, radius = 0.048, iris?: string): void {
    addSparkleEye(parent, x, y, z, radius, iris);
  }

  /** Adds one eye without a motion. */
  protected stillEye(parent: PaperNode, x: number, y: number, z: number, radius = 0.048): void {
    addStaticSparkleEye(parent, x, y, z, radius);
  }

  /** Binds a motion to one part of this figure, keyed by the figure by default. */
  protected animate(
    part: PaperDetail,
    apply: PartMotion,
    key: Interaction | undefined = this.key,
    sparkLift?: number,
  ): void {
    this.ctx.animate(part.group, apply, key, sparkLift);
  }
}
