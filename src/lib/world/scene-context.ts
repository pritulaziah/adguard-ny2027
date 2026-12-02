import type * as THREE from 'three';
import type { Interaction } from '../content/i18n';
import type { PaperAssets } from './paper/paper-assets';
import type { PaperDetail } from './paper/paper-detail';
import type { ScalarUniform } from './paper/paper-materials';
import type { PartMotion } from './part-motion';

/** Builders receive these helpers, so an object module owns no scene plumbing. */
export interface BuilderContext {
  /** The shared paper resources of the one world that is building. */
  assets: PaperAssets;
  detail: (name: string, x: number, z?: number, scale?: number, y?: number) => PaperDetail;
  place: (name: string, x: number, z?: number, scale?: number, y?: number) => THREE.Group;
  animate: (mesh: THREE.Object3D, apply: PartMotion, key?: Interaction, sparkLift?: number) => void;
}

/** The scenery context adds the root group and the camera uniform. */
export interface SceneryContext extends BuilderContext {
  group: THREE.Group;
  cameraX: ScalarUniform;
}
