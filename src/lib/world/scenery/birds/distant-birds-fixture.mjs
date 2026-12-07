import * as THREE from 'three';
import { addDistantBirds } from './distant-birds.ts';
import { PaperAssets } from '../../paper/paper-assets.ts';

/**
 * Builds the distant bird seasons on a plain group and records their parts, so
 * the season and flight tests drive the same fixtures.
 */
export function buildDistantBirds() {
  const root = new THREE.Group();
  const parts = [];
  const { seasons, flight } = addDistantBirds({
    assets: new PaperAssets(),
    group: root,
    cameraX: null,
    detail: () => {
      throw new Error('unexpected detail');
    },
    place: (name, at) => {
      const group = new THREE.Group();
      group.name = name;
      group.position.set(at.x, at.y ?? 0.34, at.z ?? 0);
      group.scale.setScalar(at.scale ?? 1);
      root.add(group);
      return group;
    },
    animate: (mesh, apply) => {
      parts.push({
        mesh,
        position: mesh.position.clone(),
        rotation: mesh.rotation.clone(),
        scale: mesh.scale.clone(),
        phase: parts.length * 0.73,
        worldX: mesh.position.x,
        span: mesh.userData.motionSpan,
        apply,
      });
    },
  });
  return { root, parts, seasons, flight };
}
