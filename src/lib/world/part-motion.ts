import type * as THREE from 'three';
import type { Interaction } from '../content/i18n';

/**
 * One moving part of the paper world. A figure passes the motion function to
 * `animate` by reference, so the figure names the motion that it uses and the
 * frame loop calls that function without a lookup or a branch.
 */
export interface PaperPart {
  mesh: THREE.Object3D;
  /** Rest transform, captured when the part is built. */
  position: THREE.Vector3;
  rotation: THREE.Euler;
  scale: THREE.Vector3;
  phase: number;
  /** World x at build time, used to skip parts far from the camera. */
  worldX: number;
  /** Optional override for the camera distance cull span. */
  span?: number;
  /** Scene time of the last click, if the part reacts to one. */
  startedAt?: number;
  key?: Interaction;
  sparkLift?: number;
  /** Bound motion. The loop calls it without a lookup or a branch. */
  apply: PartMotion;
}

/** Values that all parts share on one frame. The scene fills this object once. */
export interface MotionFrame {
  time: number;
  delta: number;
  reduced: boolean;
  distance: number;
  speed?: number;
  /** How far the finale van has left the last stop, in world units. */
  departure?: number;
}

export type PartMotion = (part: PaperPart, frame: MotionFrame) => void;

/** The rest motion. A part that passes it holds its built pose. */
export const still: PartMotion = () => {};

/** A part with this motion has nothing to animate each frame. */
export function isAnimated(part: PaperPart): boolean {
  return part.apply !== still;
}
