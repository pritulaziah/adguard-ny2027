import type * as THREE from 'three';
import type { Interaction } from '../content/i18n';
import { distantBirds } from './birds/distant-birds';
import { butterfly, butterflyWing } from './scenery/summer/butterfly-motion';
import { beeOrbit } from './animals/motions/beehive-motion';
import { birdLift, birdPeck } from './animals/motions/bird-motion';
import { bunnyFold } from './animals/motions/bunny-motion';
import { catBlink, catHead, catTail } from './animals/motions/cat-motion';
import { cowEar, cowHead, cowTail } from './animals/motions/cow-motion';
import { deerBow, deerFlick } from './animals/motions/deer-motion';
import { foxHead } from './animals/motions/fox-motion';
import { frogHop } from './animals/motions/frog-motion';
import { hedgehogStep } from './animals/motions/hedgehog-motion';
import { owlHead } from './animals/motions/owl-motion';
import { snowmanWave } from './animals/motions/snowman-motion';
import { squirrelAcorn } from './animals/motions/squirrel-motion';
import { cloudDrift } from './scenery/sky/cloud-motion';

/**
 * Every moving part names one motion. The registry below binds the motion to
 * the part at build time, so the frame loop calls a function and does not
 * compare kind strings for every part on every frame.
 */
export const PART_KINDS = [
  'still',
  'bee-orbit',
  'bird-peck',
  'bird-lift',
  'bunny-fold',
  'cat-head',
  'cat-blink',
  'cat-tail',
  'cow-head',
  'cow-tail',
  'cow-ear',
  'deer-bow',
  'deer-flick',
  'fox-head',
  'frog-hop',
  'hedgehog-step',
  'owl-head',
  'snowman-wave',
  'squirrel-acorn',
  'cloud-drift',
  'distant-birds',
  'butterfly',
  'butterfly-wing',
] as const;

export type PartKind = (typeof PART_KINDS)[number];

export interface PaperPart {
  mesh: THREE.Object3D;
  /** Rest transform, captured when the part is built. */
  position: THREE.Vector3;
  rotation: THREE.Euler;
  scale: THREE.Vector3;
  kind: PartKind;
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

const still: PartMotion = () => {};

const motions: Record<PartKind, PartMotion> = {
  still,
  'bee-orbit': beeOrbit,
  'bird-peck': birdPeck,
  'bird-lift': birdLift,
  'bunny-fold': bunnyFold,
  'cat-head': catHead,
  'cat-blink': catBlink,
  'cat-tail': catTail,
  'cow-head': cowHead,
  'cow-tail': cowTail,
  'cow-ear': cowEar,
  'deer-bow': deerBow,
  'deer-flick': deerFlick,
  'fox-head': foxHead,
  'frog-hop': frogHop,
  'hedgehog-step': hedgehogStep,
  'owl-head': owlHead,
  'snowman-wave': snowmanWave,
  'squirrel-acorn': squirrelAcorn,
  'cloud-drift': cloudDrift,
  'distant-birds': distantBirds,
  butterfly,
  'butterfly-wing': butterflyWing,
};

export function motionFor(kind: PartKind): PartMotion {
  return motions[kind];
}

/** Parts with this kind have nothing to animate each frame. */
export function isAnimated(part: PaperPart): boolean {
  return part.kind !== 'still';
}
