import * as THREE from 'three';

/** Tells the sweep that another owner releases this resource. */
export type OwnedResource = (resource: THREE.BufferGeometry | THREE.Material | THREE.Texture) => boolean;

/** A TSL node holds its texture in `value`, not in a material field. */
interface NodeLike {
  isNode: true;
  traverse(callback: (node: NodeLike) => void): void;
  value?: unknown;
}

function isNode(value: unknown): value is NodeLike {
  if (typeof value !== 'object' || value === null) return false;
  const node = value as Partial<NodeLike>;
  return node.isNode === true && typeof node.traverse === 'function';
}

/**
 * Disposes the geometry, material, texture, and instance buffers of every
 * drawable in the scene. The per-owner destroy methods stay the primary path;
 * this sweep catches anything that a builder created and did not register.
 *
 * `owned` names the resources of another owner, such as the shared paper sheet
 * and its grain. The sweep skips them, so nothing is released twice.
 */
export function disposeSceneResources(scene: THREE.Scene, owned: OwnedResource = () => false): void {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();

  const keepTexture = (texture: unknown): void => {
    if (texture instanceof THREE.Texture && !owned(texture)) textures.add(texture);
  };

  scene.traverse(object => {
    if (!(
      object instanceof THREE.Mesh ||
      object instanceof THREE.Points ||
      object instanceof THREE.Line ||
      object instanceof THREE.Sprite
    ))
      return;
    if (object instanceof THREE.InstancedMesh) object.dispose();
    if ('geometry' in object && object.geometry && !owned(object.geometry)) geometries.add(object.geometry);
    const mats = Array.isArray(object.material) ? object.material : [object.material];
    for (const material of mats) {
      if (!material || owned(material) || materials.has(material)) continue;
      materials.add(material);
      for (const value of Object.values(material)) {
        keepTexture(value);
        // A texture that feeds a node graph never becomes a material field.
        if (isNode(value)) value.traverse(node => keepTexture(node.value));
      }
    }
  });

  for (const geometry of geometries) geometry.dispose();
  for (const material of materials) material.dispose();
  for (const texture of textures) texture.dispose();
}
