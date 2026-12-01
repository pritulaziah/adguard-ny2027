import * as THREE from 'three';
import type { Interaction } from '../../content/i18n';
import type { PaperAssets } from '../paper/paper-assets';
import { PaperDetail } from '../paper/paper-detail';
import { isAnimated, motionFor, type PaperPart } from '../part-motion';
import type { SceneryContext } from '../scene-context';
import { InteractionAnchors } from './interaction-anchors';
import type { PaperScene } from './paper-scene';

/**
 * The build-time owner of the paper scene. It registers every detail, every
 * movable part, and every interaction anchor in one place, so the scenery
 * function only names the objects and their places along the route.
 */
export class PaperSceneBuilder implements SceneryContext {
  readonly group = new THREE.Group();
  readonly cameraX: SceneryContext['cameraX'];
  readonly assets: PaperAssets;
  private readonly registeredParts: PaperPart[] = [];
  private readonly movingParts: PaperPart[] = [];
  private readonly details: PaperDetail[] = [];
  private readonly gesturePhases = new Map<Interaction, number>();
  private readonly registeredAnchors = new InteractionAnchors();

  constructor(assets: PaperAssets, cameraX: SceneryContext['cameraX']) {
    this.assets = assets;
    this.cameraX = cameraX;
    this.group.name = 'adguard-paper-scenery';
  }

  get anchors(): InteractionAnchors {
    return this.registeredAnchors;
  }

  readonly detail = (name: string, x: number, z = -1.1, scale = 1, y = 0.34): PaperDetail => {
    const object = new PaperDetail(this.assets, this.group, name, x, y, z, scale);
    this.details.push(object);
    return object;
  };

  readonly place = (name: string, x: number, z = -1.1, scale = 1, y = 0.34): THREE.Group => {
    const object = new THREE.Group();
    object.name = name;
    object.position.set(x, y, z);
    object.scale.setScalar(scale);
    this.group.add(object);
    return object;
  };

  readonly animate = (mesh: THREE.Object3D, kind: PaperPart['kind'], key?: Interaction, sparkLift?: number): void => {
    // A part moves on its own, so its local matrix must follow every frame.
    mesh.matrixAutoUpdate = true;
    mesh.updateWorldMatrix(true, false);
    let phase = this.registeredParts.length * 0.73;
    if (key) {
      phase = this.gesturePhases.get(key) ?? phase;
      this.gesturePhases.set(key, phase);
      mesh.userData.gesturePhase = phase;
      // The spark layer reads the lift from the anchor itself, so it never
      // needs the part list of the build.
      if (sparkLift !== undefined) mesh.userData.sparkLift = sparkLift;
      this.registeredAnchors.add(key, mesh);
    }
    const part: PaperPart = {
      mesh,
      kind,
      position: mesh.position.clone(),
      rotation: mesh.rotation.clone(),
      scale: mesh.scale.clone(),
      phase,
      worldX: mesh.matrixWorld.elements[12],
      span: typeof mesh.userData.motionSpan === 'number' ? mesh.userData.motionSpan : undefined,
      key,
      sparkLift,
      // The motion binds here, once. The frame loop never selects a case.
      apply: motionFor(kind),
    };
    this.registeredParts.push(part);
    if (isAnimated(part)) this.movingParts.push(part);
  };

  /** Builds every detail once and returns the rendered scene. */
  finish(): PaperScene {
    // Every detail and part builds one mesh. Static groups bake into their owner.
    for (const object of this.details) object.build();
    return { group: this.group, parts: this.registeredParts, animated: this.movingParts };
  }
}
