import { expect, test, vi } from 'vitest';
import * as THREE from 'three';
import { MeshBasicNodeMaterial } from 'three/webgpu';
import { texture } from 'three/tsl';
import { disposeSceneResources } from './dispose-scene.ts';

test('the scene sweep releases instance buffers as well as geometry, material, and textures', () => {
  const scene = new THREE.Scene();
  const geometry = new THREE.BoxGeometry(1, 1, 1);
  const map = new THREE.Texture();
  const material = new THREE.MeshBasicMaterial({ map });
  const instanced = new THREE.InstancedMesh(geometry, material, 2);
  scene.add(instanced);

  const instancedDispose = vi.spyOn(instanced, 'dispose');
  const geometryDispose = vi.spyOn(geometry, 'dispose');
  const materialDispose = vi.spyOn(material, 'dispose');
  const textureDispose = vi.spyOn(map, 'dispose');

  disposeSceneResources(scene);

  expect(instancedDispose).toHaveBeenCalled();
  expect(geometryDispose).toHaveBeenCalled();
  expect(materialDispose).toHaveBeenCalled();
  expect(textureDispose).toHaveBeenCalled();
});

test('a texture inside a node graph is released', () => {
  const scene = new THREE.Scene();
  const picture = new THREE.Texture();
  const material = new MeshBasicNodeMaterial();
  material.colorNode = texture(picture);
  scene.add(new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), material));

  const textureDispose = vi.spyOn(picture, 'dispose');
  disposeSceneResources(scene);

  expect(textureDispose).toHaveBeenCalled();
});

test('the sweep leaves an owned resource to its owner', () => {
  const scene = new THREE.Scene();
  const ownedGeometry = new THREE.BoxGeometry(1, 1, 1);
  const ownedMaterial = new THREE.MeshBasicMaterial();
  const ownedTexture = new THREE.Texture();
  const freeGeometry = new THREE.BoxGeometry(1, 1, 1);
  const freeMaterial = new THREE.MeshBasicMaterial({ map: ownedTexture });
  scene.add(new THREE.Mesh(ownedGeometry, ownedMaterial));
  scene.add(new THREE.Mesh(freeGeometry, freeMaterial));

  const ownedGeometryDispose = vi.spyOn(ownedGeometry, 'dispose');
  const ownedMaterialDispose = vi.spyOn(ownedMaterial, 'dispose');
  const ownedTextureDispose = vi.spyOn(ownedTexture, 'dispose');
  const freeGeometryDispose = vi.spyOn(freeGeometry, 'dispose');
  const freeMaterialDispose = vi.spyOn(freeMaterial, 'dispose');

  disposeSceneResources(
    scene,
    resource => resource === ownedGeometry || resource === ownedMaterial || resource === ownedTexture,
  );

  expect(ownedGeometryDispose).not.toHaveBeenCalled();
  expect(ownedMaterialDispose).not.toHaveBeenCalled();
  expect(ownedTextureDispose).not.toHaveBeenCalled();
  expect(freeGeometryDispose).toHaveBeenCalled();
  expect(freeMaterialDispose).toHaveBeenCalled();
});
