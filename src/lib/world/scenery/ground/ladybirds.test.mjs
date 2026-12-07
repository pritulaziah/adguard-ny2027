import { expect, test, vi } from 'vitest';
import * as THREE from 'three';
import { Ladybirds, LADYBIRD_SPOTS } from './ladybirds.ts';
import { PaperAssets } from '../../paper/paper-assets.ts';
import { GROUND_TOP_Y, stopX } from '../../route/route.ts';
import { seasonAt } from '../../route/seasons.ts';
import { BASE_FOV, CameraRig } from '../../year/camera/camera.ts';

test('the grounded ladybirds keep their feet above the bottom of the landscape frame', () => {
  const assets = new PaperAssets();
  const root = new THREE.Group();
  const field = new Ladybirds(assets, root);
  const mesh = root.getObjectByName('paper-ladybirds');
  const camera = new THREE.PerspectiveCamera(BASE_FOV, 1, 0.1, 100);
  const rig = new CameraRig(camera, false);
  rig.resize(1440, 900);
  root.updateMatrixWorld(true);
  mesh.geometry.computeBoundingBox();
  const matrix = new THREE.Matrix4();
  try {
    for (const [index, spot] of LADYBIRD_SPOTS.entries()) {
      rig.update(1, true, stopX(spot.stop), 0);
      mesh.getMatrixAt(index, matrix);
      const box = mesh.geometry.boundingBox.clone().applyMatrix4(matrix).applyMatrix4(mesh.matrixWorld);
      for (const x of [box.min.x, box.max.x]) {
        for (const z of [box.min.z, box.max.z]) {
          const point = new THREE.Vector3(x, box.min.y, z).project(camera);
          expect(point.y, 'feet stay inside the ground strip').toBeGreaterThan(-0.98);
        }
      }
    }
  } finally {
    field.destroy();
    assets.dispose();
  }
});

test('three different ladybirds share one paper mesh, lie on the ground, and remain inside spring', () => {
  const assets = new PaperAssets();
  const root = new THREE.Group();
  const field = new Ladybirds(assets, root);
  const mesh = root.getObjectByName('paper-ladybirds');
  const matrix = new THREE.Matrix4();
  const color = new THREE.Color();
  try {
    expect(mesh).toBeInstanceOf(THREE.InstancedMesh);
    expect(mesh.count).toBe(3);
    expect(root.children.filter(child => child.isMesh)).toHaveLength(1);
    expect(new Set(LADYBIRD_SPOTS.map(spot => spot.color)).size).toBe(3);
    mesh.geometry.computeBoundingBox();
    for (const [index, spot] of LADYBIRD_SPOTS.entries()) {
      expect(seasonAt(stopX(spot.stop) + spot.offset)).toBe('spring');
      mesh.getColorAt(index, color);
      expect('#' + color.getHexString()).toBe(spot.color);
      mesh.getMatrixAt(index, matrix);
      const box = mesh.geometry.boundingBox.clone().applyMatrix4(matrix);
      expect(box.min.y).toBeGreaterThanOrEqual(GROUND_TOP_Y);
      expect(box.min.y).toBeLessThan(GROUND_TOP_Y + 0.01);
      expect(box.max.y, 'the small paper profile remains readable').toBeGreaterThan(GROUND_TOP_Y + 0.1);
      expect(box.max.y, 'ladybirds stay smaller than the snails').toBeLessThan(GROUND_TOP_Y + 0.16);
      expect(box.getSize(new THREE.Vector3()).x, 'small ground insects').toBeLessThan(0.25);
    }
    field.update(20, false, stopX(3));
    for (let index = 0; index < 3; index++) {
      mesh.getMatrixAt(index, matrix);
      expect(matrix.elements[13]).toBeCloseTo(GROUND_TOP_Y + 0.003);
    }
  } finally {
    field.destroy();
    assets.dispose();
  }
});

test('ladybirds crawl independently, keep their height, restore reduced motion, and release buffers once', () => {
  const assets = new PaperAssets();
  const root = new THREE.Group();
  const field = new Ladybirds(assets, root);
  const mesh = root.getObjectByName('paper-ladybirds');
  const rest = [...mesh.instanceMatrix.array];
  const materialDispose = vi.spyOn(assets.sheet(), 'dispose');
  const geometryDispose = vi.spyOn(mesh.geometry, 'dispose');
  const instanceDispose = vi.spyOn(mesh, 'dispose');
  try {
    field.update(7, false, stopX(3));
    expect([...mesh.instanceMatrix.array]).not.toEqual(rest);
    const first = [...mesh.instanceMatrix.array];
    field.update(9, false, stopX(3));
    for (let index = 0; index < 3; index++) {
      expect(mesh.instanceMatrix.array[index * 16 + 12]).not.toBe(first[index * 16 + 12]);
      expect(mesh.instanceMatrix.array[index * 16 + 13]).toBe(rest[index * 16 + 13]);
    }
    field.update(10, true, stopX(3));
    expect([...mesh.instanceMatrix.array]).toEqual(rest);
    const version = mesh.instanceMatrix.version;
    field.update(11, true, stopX(3));
    field.update(12, false, stopX(8));
    expect(mesh.instanceMatrix.version).toBe(version);
    field.destroy();
    field.destroy();
    expect(root.children).toHaveLength(0);
    expect(geometryDispose).toHaveBeenCalledTimes(1);
    expect(instanceDispose).toHaveBeenCalledTimes(1);
    expect(materialDispose).not.toHaveBeenCalled();
  } finally {
    field.destroy();
    vi.restoreAllMocks();
    assets.dispose();
  }
});

test('ladybirds keep the same flat paper plane as the snails while crawling in either direction', () => {
  const assets = new PaperAssets();
  const root = new THREE.Group();
  const field = new Ladybirds(assets, root);
  const mesh = root.getObjectByName('paper-ladybirds');
  mesh.geometry.computeBoundingBox();
  const size = mesh.geometry.boundingBox.getSize(new THREE.Vector3());
  const matrix = new THREE.Matrix4();
  try {
    expect(size.z, 'thin cuts instead of a three-dimensional shell').toBeLessThan(0.12);
    expect(size.y / size.x, 'a round profile instead of a long beetle').toBeGreaterThan(0.6);
    for (const time of [0, 8, 18, 30, 45]) {
      field.update(time, false, stopX(3));
      for (const [index, spot] of LADYBIRD_SPOTS.entries()) {
        mesh.getMatrixAt(index, matrix);
        expect(matrix.elements[2], 'no turn into scene depth').toBeCloseTo(0);
        expect(matrix.elements[8]).toBeCloseTo(0);
        expect(matrix.elements[14], 'crawl stays in one ground lane').toBeCloseTo(spot.z);
        expect(Math.abs(matrix.elements[0]), 'a turn mirrors the drawing').toBeCloseTo(spot.scale);
      }
    }
  } finally {
    field.destroy();
    assets.dispose();
  }
});
