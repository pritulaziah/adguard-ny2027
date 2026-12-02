import type * as THREE from 'three';
import type { Interaction } from '../content/i18n';
import type { PaperAssets } from './paper/paper-assets';
import type { PaperDetail } from './paper/paper-detail';
import type { ScalarUniform } from './paper/paper-materials';
import type { PartMotion } from './part-motion';

/** Where one paper object sits on the canvas, and how large it is. */
export interface PaperSpot {
  x: number;
  /** Vertical position. The canvas default is 0.34. */
  y?: number;
  /** Depth. The canvas default is -1.1. */
  z?: number;
  /** Uniform scale. The canvas default is 1. */
  scale?: number;
}

/** Mounts a folded paper detail on the world canvas. */
export interface PaperCanvas {
  detail(name: string, at: PaperSpot): PaperDetail;
}

/** The shared paper of one world and the root group of its scene. */
export interface PaperSurface {
  readonly assets: PaperAssets;
  readonly group: THREE.Group;
}

/** Mounts a group that keeps its own transform, such as a mascot sprite. */
export interface PaperMount {
  place(name: string, at: PaperSpot): THREE.Group;
}

/** Binds a motion to one built part, so the frame loop only calls a function. */
export interface Animator {
  animate(mesh: THREE.Object3D, apply: PartMotion, key?: Interaction, sparkLift?: number): void;
}

/** The camera uniform that a seasonal material reads for the parallax. */
export interface Parallax {
  readonly cameraX: ScalarUniform;
}

/** A builder that mounts paper on the canvas and binds motion to it. */
export type CanvasAndAnimator = PaperCanvas & Animator;

/** The whole builder context: every part of the canvas, the animator, and the camera. */
export interface SceneryContext extends PaperCanvas, PaperSurface, PaperMount, Animator, Parallax {}
