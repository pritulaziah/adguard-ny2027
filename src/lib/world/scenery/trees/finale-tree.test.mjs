import { afterEach, expect, test, vi } from 'vitest';
import * as THREE from 'three';
import { FINALE_TREE_X } from '../../route/finale.ts';
import { PaperAssets } from '../../paper/paper-assets.ts';
import { PaperDetail } from '../../paper/paper-detail.ts';
import { FINALE_GIFT_PLANES } from './finale-gifts.ts';
import { addFinaleTree } from './finale-tree.ts';

const assets = new PaperAssets();
const geometries = [];

afterEach(() => {
  for (const geometry of geometries.splice(0)) geometry.dispose();
  assets.dispose();
});

function buildFinale(originalTreeSize = false) {
  const group = new THREE.Group();
  const details = [];
  const animate = vi.fn();
  addFinaleTree({
    assets,
    detail(name, at) {
      const effectiveScale = originalTreeSize && name === 'paper-finale-tree' ? 1 : (at.scale ?? 1);
      const detail = new PaperDetail(assets, group, name, at.x, at.y ?? 0.34, at.z, effectiveScale);
      details.push(detail);
      return detail;
    },
    animate,
  });
  for (const detail of details) {
    const geometry = detail.buildGeometry();
    geometries.push(geometry);
    detail.group.add(new THREE.Mesh(geometry, assets.sheet()));
  }
  group.updateMatrixWorld(true);
  const tree = group.getObjectByName('paper-finale-tree');
  const giftPlanes = FINALE_GIFT_PLANES.map(plane => group.getObjectByName(plane.name));
  return { tree, giftPlanes, animate };
}

function colorBounds(mesh, hex) {
  const color = new THREE.Color(hex);
  const colors = mesh.geometry.getAttribute('color');
  const positions = mesh.geometry.getAttribute('position');
  const box = new THREE.Box3();
  for (let i = 0; i < colors.count; i++) {
    if (
      Math.abs(colors.getX(i) - color.r) < 1e-6 &&
      Math.abs(colors.getY(i) - color.g) < 1e-6 &&
      Math.abs(colors.getZ(i) - color.b) < 1e-6
    ) {
      box.expandByPoint(new THREE.Vector3().fromBufferAttribute(positions, i).applyMatrix4(mesh.matrixWorld));
    }
  }
  return box;
}

test('the finale tree grows uniformly by ten percent with its root fixed', () => {
  const original = buildFinale(true);
  const enlarged = buildFinale();
  const originalBox = new THREE.Box3().setFromObject(original.tree);
  const enlargedBox = new THREE.Box3().setFromObject(enlarged.tree);
  const oldSize = originalBox.getSize(new THREE.Vector3());
  const newSize = enlargedBox.getSize(new THREE.Vector3());

  for (const axis of ['x', 'y', 'z']) expect(newSize[axis]).toBeCloseTo(oldSize[axis] * 1.1, 5);
  expect(enlarged.tree.position.toArray()).toEqual([FINALE_TREE_X, 0.34, -2.45]);
  expect(enlargedBox.min.y).toBeCloseTo(originalBox.min.y, 5);
  expect(enlargedBox.min.y).toBeCloseTo(0.34, 5);
  expect(enlargedBox.max.y).toBeCloseTo(0.34 + 3.78 * 1.1, 5);
  expect(enlarged.tree.children).toHaveLength(1);
  const mesh = enlarged.tree.children[0];
  expect(mesh.material).toBe(assets.sheet());
  expect(mesh.geometry.getAttribute('position').array).toEqual(
    original.tree.children[0].geometry.getAttribute('position').array,
  );
  expect(enlarged.animate).not.toHaveBeenCalled();
});

test('both paper star layers grow with the crown', () => {
  const original = buildFinale(true);
  const enlarged = buildFinale();
  for (const hex of ['#b99958', '#f0d598']) {
    const before = colorBounds(original.tree.children[0], hex);
    const after = colorBounds(enlarged.tree.children[0], hex);
    expect(before.isEmpty()).toBe(false);
    expect(after.isEmpty()).toBe(false);
    const oldSize = before.getSize(new THREE.Vector3());
    const newSize = after.getSize(new THREE.Vector3());
    for (const axis of ['x', 'y', 'z']) expect(newSize[axis]).toBeCloseTo(oldSize[axis] * 1.1, 5);
    expect(after.max.y - enlarged.tree.position.y).toBeCloseTo((before.max.y - original.tree.position.y) * 1.1, 5);
  }
});

test('the two gift batches hold at least 11 varied, non-overlapping parcels beside the enlarged tree', () => {
  const original = buildFinale(true);
  const enlarged = buildFinale();
  const allGifts = FINALE_GIFT_PLANES.flatMap(plane => plane.gifts);

  expect(enlarged.giftPlanes).toHaveLength(2);
  expect(allGifts.length).toBeGreaterThanOrEqual(11);
  expect(new Set(allGifts.map(gift => `${gift.width}x${gift.height}`)).size).toBeGreaterThanOrEqual(6);

  for (const [index, plane] of enlarged.giftPlanes.entries()) {
    const specPlane = FINALE_GIFT_PLANES[index];
    const before = original.giftPlanes[index];
    expect(plane, specPlane.name).toBeTruthy();
    expect(plane.position.toArray()).toEqual([FINALE_TREE_X, 0.34, specPlane.z]);
    expect(plane.scale.toArray()).toEqual([1, 1, 1]);
    expect(plane.matrixWorld.elements).toEqual(before.matrixWorld.elements);
    expect(plane.children).toHaveLength(1);
    expect(plane.children[0].material).toBe(assets.sheet());
    expect(plane.children[0].geometry.getAttribute('position').array).toEqual(
      before.children[0].geometry.getAttribute('position').array,
    );

    // Adjacent parcels in one depth plane never intersect (including the lid overhang).
    const sorted = [...specPlane.gifts].sort((a, b) => a.dx - b.dx);
    const lidOverhang = 0.024;
    for (let i = 1; i < sorted.length; i++) {
      const leftEdge = sorted[i - 1].dx + sorted[i - 1].width / 2 + lidOverhang;
      const rightEdge = sorted[i].dx - sorted[i].width / 2 - lidOverhang;
      expect(rightEdge, `${specPlane.name} gap ${i}`).toBeGreaterThan(leftEdge);
    }
  }

  // Depth planes step cleanly from beneath the tree (-1.72) to the foreground row (+0.15).
  expect(enlarged.giftPlanes[0].position.z).toBeGreaterThan(enlarged.tree.position.z);
  expect(enlarged.giftPlanes[1].position.z - enlarged.giftPlanes[0].position.z).toBeGreaterThan(0.5);
});
