import { expect, test } from 'vitest';
import * as THREE from 'three';
import { PaperAssets } from '../../paper/paper-assets.ts';
import { PaperDetail } from '../../paper/paper-detail.ts';
import { addAutumnShrub } from './autumn-plants.ts';
import { SHRUB_SHADOW, SHRUB_GREEN, BERRY_RED } from '../../paper/paper-colors.ts';

function createShrub(seed) {
  const assets = new PaperAssets();
  const group = new THREE.Group();
  let detail;
  addAutumnShrub(
    {
      detail: (name, at) => {
        detail = new PaperDetail(assets, group, name, at.x, 0, at.z, at.scale ?? 1);
        return detail;
      },
    },
    0,
    0,
    seed,
  );
  const mesh = detail.build();
  return {
    group,
    mesh,
    destroy() {
      mesh.geometry.dispose();
      assets.dispose();
    },
  };
}

test('layered shrubs keep one mesh and stay within their original planting space', () => {
  for (const seed of [202610, 202641, 1, 99]) {
    const shrub = createShrub(seed);
    try {
      const meshes = [];
      shrub.group.traverse(object => {
        if (object.isMesh) meshes.push(object);
      });
      expect(meshes).toHaveLength(1);
      const geometry = shrub.mesh.geometry;
      geometry.computeBoundingBox();
      const box = geometry.boundingBox;
      expect(box.min.x).toBeGreaterThan(-0.85);
      expect(box.max.x).toBeLessThan(0.85);
      expect(box.min.y).toBeGreaterThanOrEqual(0);
      expect(box.max.y).toBeLessThan(0.85);
      expect(geometry.attributes.position.count / 3).toBeLessThan(1000);

      // Rounded cuts have separate depth bands, including cuts of the same colour.
      const positions = geometry.attributes.position;
      const colors = geometry.attributes.color;
      const foliageColors = [SHRUB_SHADOW, SHRUB_GREEN].map(hex => new THREE.Color(hex));
      const depths = new Set();
      for (let i = 0; i < colors.count; i++) {
        if (
          foliageColors.some(
            color =>
              Math.abs(colors.getX(i) - color.r) < 1e-6 &&
              Math.abs(colors.getY(i) - color.g) < 1e-6 &&
              Math.abs(colors.getZ(i) - color.b) < 1e-6,
          )
        )
          depths.add(Number(positions.getZ(i).toFixed(4)));
      }
      const faces = [...depths].sort((a, b) => a - b);
      expect(faces.length).toBeGreaterThanOrEqual(8);
      expect(faces.length % 2).toBe(0);
      for (let i = 2; i < faces.length; i += 2) {
        expect(faces[i] - faces[i - 1]).toBeGreaterThanOrEqual(0.002);
      }

      // Keep the restrained paper palette: two foliage tones, flat berries, and cut edges.
      const palette = [SHRUB_SHADOW, SHRUB_GREEN, BERRY_RED].flatMap(hex => {
        const color = new THREE.Color(hex);
        return [color, color.clone().multiplyScalar(0.72)];
      });
      for (let i = 0; i < colors.count; i++) {
        expect(
          palette.some(
            color =>
              Math.abs(colors.getX(i) - color.r) < 1e-6 &&
              Math.abs(colors.getY(i) - color.g) < 1e-6 &&
              Math.abs(colors.getZ(i) - color.b) < 1e-6,
          ),
        ).toBe(true);
      }
    } finally {
      shrub.destroy();
    }
  }
});

test('shrub placement and paper cuts repeat for the same seed', () => {
  const first = createShrub(202610);
  const same = createShrub(202610);
  const other = createShrub(202641);
  try {
    expect(first.mesh.geometry.attributes.position.array).toEqual(same.mesh.geometry.attributes.position.array);
    expect(first.mesh.geometry.attributes.color.array).toEqual(same.mesh.geometry.attributes.color.array);
    expect(first.group.children[0].matrix.elements).toEqual(same.group.children[0].matrix.elements);
    expect(first.mesh.geometry.attributes.position.array).not.toEqual(other.mesh.geometry.attributes.position.array);
  } finally {
    first.destroy();
    same.destroy();
    other.destroy();
  }
});
