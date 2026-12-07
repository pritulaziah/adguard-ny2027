import { SEASON_BORDERS } from '../route/seasons.ts';
import { SUMMER_BRIDGE_X } from '../route/summer-bridge.ts';
import { riverCenterX, riverHalfWidth, riverProgressAtZ } from './summer/river-curve.ts';
import { expect, test } from 'vitest';
import * as THREE from 'three';
import { ROUTE_LAYOUT } from './route-layout.ts';
import { JOURNEY_END, ROAD_Z, stopX } from '../route/route.ts';
import { BASE_FOV, CameraRig } from '../year/camera/camera.ts';

/**
 * Half-width of a broad tree canopy at scale 1. The widest back cluster of
 * `trees/broad-tree.ts` sits at 0.78 and is 1.05 wide.
 */
const TREE_CANOPY_HALF_WIDTH = 1.31;

const figures = ROUTE_LAYOUT.filter(item => item.variant === 'animal');

test('the compact planes place figures on both sides of the straight road', () => {
  for (let stop = 1; stop <= 9; stop++) {
    const group = figures.filter(figure => figure.stop === stop);
    expect(
      group.some(figure => figure.z > ROAD_Z + 0.6),
      `near figure at stop ${stop}`,
    ).toBe(true);
    expect(
      group.some(figure => figure.z < ROAD_Z - 0.6),
      `rear figure at stop ${stop}`,
    ).toBe(true);
    for (const figure of group) {
      expect(figure.z).toBeGreaterThanOrEqual(-2.3);
      expect(figure.z).toBeLessThanOrEqual(0.2);
    }
  }
});

test('the goat joins the rooster, the bear joins the cow, and the hive stays behind them', () => {
  const find = name => figures.find(figure => figure.animal === name);
  expect(find('goat').stop).toBe(5);
  expect(find('rooster').stop).toBe(5);
  expect(find('bear').stop).toBe(6);
  expect(find('cow').stop).toBe(6);
  expect(find('beehive').stop).toBe(6);
  expect(find('beehive').z).toBeLessThan(find('bear').z);
  const hive = find('beehive');
  expect(hive.offset - find('bear').offset).toBeGreaterThan(1.2);
  expect(hive.offset - find('bear').offset).toBeLessThan(1.7);
  expect(SEASON_BORDERS.autumn - stopX(hive.stop) - hive.offset).toBeGreaterThan(1.7);
  expect(find('hedgehog').stop).toBe(9);
  expect(find('deer')).toMatchObject({ stop: 3, offset: -2.9, z: -1.95 });
  expect(find('badger')).toMatchObject({ stop: 2, offset: 2.85, z: 0.1 });
  expect(find('bird')).toBeUndefined();
  expect(find('reindeer').stop).toBe(0);
  expect(find('fawn')).toBeUndefined();
  expect(find('mole')).toBeUndefined();
  expect(find('wolf')).toBeUndefined();
});

test('summer tree trunks stand clear of the river and its banks', () => {
  for (const tree of ROUTE_LAYOUT.filter(item => item.variant === 'tree' && item.tree.startsWith('summer-'))) {
    const x = stopX(tree.stop) + tree.offset;
    const riverX = SUMMER_BRIDGE_X + riverCenterX(tree.z);
    expect(Math.abs(x - riverX), `tree at stop ${tree.stop}, offset ${tree.offset}`).toBeGreaterThan(
      riverHalfWidth(riverProgressAtZ(tree.z)) + 0.6,
    );
  }
});

test('the winter scene has no sled', () => {
  expect(ROUTE_LAYOUT.some(item => item.variant === 'prop' && item.prop === 'winter-sled')).toBe(false);
});

test('no autumn tree stands in the finale frame', () => {
  // The frame is fixed in height, so a wide monitor shows more of the world.
  // The reader also moves the camera with the pointer, so check the widest
  // case too: the frame shifts away from the route centre.
  const camera = new THREE.PerspectiveCamera(BASE_FOV, 1, 0.1, 100);
  const rig = new CameraRig(camera, false);
  for (const [width, height] of [
    [1440, 900],
    [1920, 1080],
    [2560, 1080],
  ]) {
    rig.resize(width, height);
    for (const pointer of [0, -1]) {
      rig.setPointer(pointer, 0);
      rig.update(1, true, JOURNEY_END, 0);
      for (const item of ROUTE_LAYOUT) {
        if (item.variant !== 'tree' || !item.tree.startsWith('autumn-')) continue;
        const x = stopX(item.stop) + item.offset;
        const reach = TREE_CANOPY_HALF_WIDTH * item.scale;
        for (const side of [-reach, reach]) {
          const point = new THREE.Vector3(x + side, 2.15, item.z).project(camera);
          expect(point.x, `${item.tree} at stop ${item.stop}, ${width}x${height}, pointer ${pointer}`).toBeLessThan(-1);
        }
      }
    }
  }
});
