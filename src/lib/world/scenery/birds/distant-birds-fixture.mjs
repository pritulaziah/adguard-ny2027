import * as THREE from 'three';
import { addDistantBirds } from './distant-birds.ts';
import { PaperAssets } from '../../paper/paper-assets.ts';
import { motionFor } from '../../part-motion.ts';

/**
 * Builds the distant bird seasons on a plain group and records their parts, so
 * the season and flight tests drive the same fixtures.
 */
export function buildDistantBirds() {
  const root = new THREE.Group();
  const parts = [];
  const seasons = addDistantBirds({
    assets: new PaperAssets(),
    group: root,
    cameraX: null,
    detail: () => {
      throw new Error('unexpected detail');
    },
    place: (name, x, z = 0, scale = 1, y = 0.34) => {
      const group = new THREE.Group();
      group.name = name;
      group.position.set(x, y, z);
      group.scale.setScalar(scale);
      root.add(group);
      return group;
    },
    animate: (mesh, kind) => {
      parts.push({
        mesh,
        kind,
        position: mesh.position.clone(),
        rotation: mesh.rotation.clone(),
        scale: mesh.scale.clone(),
        phase: parts.length * 0.73,
        worldX: mesh.position.x,
        span: mesh.userData.motionSpan,
        apply: motionFor(kind),
      });
    },
  });
  return { root, parts, seasons };
}
