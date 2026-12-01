import type * as THREE from 'three';
import type { PaperPart } from '../part-motion';

/** The rendered paper scene: the root group, every part, and the moving subset. */
export interface PaperScene {
  group: THREE.Group;
  /** Every registered part, including anchors that do not move. */
  parts: PaperPart[];
  /** Parts that need a motion call on each frame. */
  animated: PaperPart[];
}
