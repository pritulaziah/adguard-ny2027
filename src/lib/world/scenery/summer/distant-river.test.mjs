import { expect, test, vi } from 'vitest';
import * as THREE from 'three';
import { PaperAssets } from '../../paper/paper-assets.ts';
import { PaperDetail } from '../../paper/paper-detail.ts';
import { stopX } from '../../route/route.ts';
import { SEASON_BORDERS } from '../../route/seasons.ts';
import { SUMMER_BRIDGE_X } from '../../route/summer-bridge.ts';
import { farRidgeHeight, nearRidgeHeight } from '../ground/ridges.ts';
import { addDistantRiver } from './distant-river.ts';
import {
  FAR_RIDGE_Z,
  NEAR_RIDGE_Z,
  RIVER_FAR_RIDGE_X,
  RIVER_NEAR_RIDGE_X,
  riverYAtZ,
  sampleRiver,
} from './river-curve.ts';

test('summer river reaches behind the distant peaks with one bank detail and one TSL water ribbon', () => {
  const group = new THREE.Group();
  const details = [];
  const animate = vi.fn();
  const assets = new PaperAssets();
  addDistantRiver({
    assets,
    group,
    animate,
    detail(name, at) {
      const detail = new PaperDetail(assets, group, name, at.x, at.y ?? 0.34, at.z ?? -1.1, at.scale ?? 1);
      details.push(detail);
      return detail;
    },
  });
  expect(details).toHaveLength(1);
  expect(animate).not.toHaveBeenCalled();

  const river = group.getObjectByName('summer-distant-river');
  const water = group.getObjectByName('summer-river-water-mesh');
  expect(water).toBeInstanceOf(THREE.Mesh);

  const animatedUniforms = [];
  water.material.colorNode.traverse(node => {
    if (node.isUniformNode && typeof node.value === 'number') animatedUniforms.push(node);
  });
  expect(animatedUniforms, 'paper water layers stay still with either motion preference').toEqual([]);

  const bankGeometry = details[0].buildGeometry();
  const bankMesh = new THREE.Mesh(bankGeometry);
  bankMesh.name = 'summer-distant-river-mesh';
  river.add(bankMesh);
  group.updateMatrixWorld(true);

  const bounds = new THREE.Box3().setFromObject(river);
  expect(bounds.min.x).toBeGreaterThan(SEASON_BORDERS.summer);
  expect(bounds.max.x).toBeLessThan(SEASON_BORDERS.autumn);
  expect(bounds.min.x).toBeLessThan(SUMMER_BRIDGE_X);
  expect(bounds.max.x).toBeGreaterThan(SUMMER_BRIDGE_X);
  // Far end tucks behind torn-paper-distant-peaks (z = -7.6); near end reaches foreground.
  expect(bounds.min.z).toBeLessThan(-7.6);
  expect(bounds.max.z).toBeGreaterThan(2);
  // Water stays flat through the meadow and rises gently to the horizon valley.
  expect(bounds.max.y).toBeLessThan(0.85);

  const waterBounds = new THREE.Box3().setFromObject(water);
  expect(waterBounds.max.x - waterBounds.min.x).toBeLessThan(5);
  expect(waterBounds.min.y).toBeGreaterThanOrEqual(0.28);
  expect(waterBounds.min.z).toBeLessThan(-7.6);
  expect(waterBounds.max.z).toBeGreaterThan(2);

  const uv = water.geometry.getAttribute('uv');
  expect(uv.count).toBe(water.geometry.getAttribute('position').count);
  expect(uv.getY(0)).toBeCloseTo(0);
  expect(uv.getY(uv.count - 1)).toBeCloseTo(1);
  expect(bankGeometry.getAttribute('color').count).toBe(bankGeometry.getAttribute('position').count);

  bankGeometry.dispose();
  water.geometry.dispose();
  water.material.dispose();
  assets.dispose();
});

test('summer river narrows smoothly toward the horizon and both ridges open a valley for it', () => {
  const horizon = sampleRiver(0);
  const farPass = sampleRiver(0.25);
  const nearPass = sampleRiver(0.46);
  const bridge = sampleRiver(0.78);
  const foreground = sampleRiver(1);

  expect(foreground.halfWidth).toBeGreaterThan(bridge.halfWidth);
  expect(bridge.halfWidth).toBeGreaterThan(nearPass.halfWidth * 1.4);
  expect(nearPass.halfWidth).toBeGreaterThan(farPass.halfWidth * 1.4);
  expect(farPass.halfWidth).toBeGreaterThan(horizon.halfWidth * 1.5);

  // Near and far ridges dip cleanly beneath the rising stream at the valley crossings.
  expect(0.1 + nearRidgeHeight(RIVER_NEAR_RIDGE_X)).toBeCloseTo(riverYAtZ(NEAR_RIDGE_Z) - 0.04, 2);
  expect(-0.08 + farRidgeHeight(RIVER_FAR_RIDGE_X)).toBeCloseTo(riverYAtZ(FAR_RIDGE_Z) - 0.04, 2);

  // Far-ridge summer trees at stopX(4) - 6.0 and +4.45 remain seated on raised valley shoulders.
  expect(-0.08 + farRidgeHeight(stopX(4) - 6.0)).toBeGreaterThan(0.7);
  expect(-0.08 + farRidgeHeight(stopX(4) + 4.45)).toBeGreaterThan(0.7);
});
