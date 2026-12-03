import { expect, test } from 'vitest';
import * as THREE from 'three';
import { PaperAssets } from './paper/paper-assets.ts';
import { createScalarUniform } from './paper/paper-materials.ts';
import { seeded } from './random.ts';
import { STORY_END, STOP_COUNT, TRACK_LENGTH, stopX } from './route/route.ts';
import { SEASON_BORDERS } from './route/seasons.ts';
import { createFloor } from './scenery/ground/floor.ts';
import { createPaperScenery } from './scenery/index.ts';
import { createSkyWall } from './scenery/sky/sky-wall.ts';
import { SeasonalFleet } from './vehicles/seasonal-fleet.ts';
import { CameraRig } from './year/camera/camera.ts';
import { FinaleFireworks } from './year/finale/fireworks.ts';
import { WeatherLayer } from './year/weather/weather-layer.ts';
import { SEASONS, seasonBands } from './year/weather/weather-season.ts';

/**
 * A browser run of the shipped scene measured 37–75 draw calls, 22 000–41 000
 * triangles, and 7.00 ms per frame at 1440×900, on WebGPU and on WebGL2. The
 * census counts one call per visible renderable object, a few calls under the
 * renderer count of the same frame, so the budget keeps 15 calls above the
 * census maximum: one new figure passes, a new batch of objects fails. A wider
 * frame shows more objects, so it takes the headroom of the wider view.
 */
const DRAW_CALL_BUDGET = 80;
const WIDE_DRAW_CALL_BUDGET = 95;
/** One weather field is one draw call. The widest shape measured eight. */
const WEATHER_DRAW_BUDGET = 9;
/** The build seed of the world weather, so the census matches the live scene. */
const WEATHER_SEED = 20261129;
/** Zone index of the season that opens at each border. */
const BORDER_ZONE = { spring: 1, summer: 2, autumn: 3, winterEnd: 4 };
/** A viewport and the draw budget that its frame width allows. */
const STOP_SHAPES = [
  [1440, 900, DRAW_CALL_BUDGET],
  [390, 844, DRAW_CALL_BUDGET],
  [2560, 1080, WIDE_DRAW_CALL_BUDGET],
];
const BORDER_SHAPES = [
  [1440, 900],
  [390, 844],
];
const SWEEP_SHAPES = [...BORDER_SHAPES, [2560, 1080]];

/** Every draw call of one frame: one visible mesh, sprite, or point cloud per call. */
function drawCalls(scene, camera) {
  camera.updateMatrixWorld();
  scene.updateMatrixWorld(true);
  const frustum = new THREE.Frustum().setFromProjectionMatrix(
    new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
  );
  const sphere = new THREE.Sphere();
  let calls = 0;

  const visit = object => {
    if (!object.visible) return;
    if (object.isMesh || object.isSprite || object.isPoints) {
      const material = object.material;
      const drawn = !material || Array.isArray(material) || material.visible !== false;
      if (drawn) {
        if (object.frustumCulled === false) calls++;
        else if (object.geometry?.getAttribute('position')) {
          object.geometry.computeBoundingSphere();
          sphere.copy(object.geometry.boundingSphere).applyMatrix4(object.matrixWorld);
          if (frustum.intersectsSphere(sphere)) calls++;
        }
      }
    }
    for (const child of object.children) visit(child);
  };

  visit(scene);
  return calls;
}

/** Field indices that the layer keeps in the draw list, one per weather draw call. */
function visibleFields(weather) {
  const indices = [];
  for (let index = 0; index < weather.fields.length; index++) {
    if (weather.fields[index].points.visible) indices.push(index);
  }
  return indices;
}

function buildWorld() {
  const assets = new PaperAssets();
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
  createSkyWall(assets, scene, createScalarUniform(0));
  createFloor(assets, scene);
  const paper = createPaperScenery(assets, createScalarUniform(0));
  scene.add(paper.scene.group);
  const weather = new WeatherLayer(scene, false, seeded(WEATHER_SEED));
  const fireworks = new FinaleFireworks(assets, scene, camera, false);
  const fleet = new SeasonalFleet(assets, scene);
  const rig = new CameraRig(camera, false);

  const place = distance => {
    rig.update(1, true, distance, 0);
    weather.update(camera);
    fleet.update(distance, 1 / 60, 0, false);
  };

  const destroy = () => {
    weather.destroy();
    fireworks.destroy();
    fleet.destroy();
    for (const season of paper.birds) season.destroy();
    assets.dispose();
  };

  return { scene, camera, rig, weather, place, destroy };
}

test('the visible draw list stays inside the budget at every stop and the finale', () => {
  const world = buildWorld();
  const distances = [...Array(STOP_COUNT).keys()].map(stopX).concat(STORY_END);
  try {
    for (const [width, height, budget] of STOP_SHAPES) {
      world.rig.resize(width, height);
      for (const distance of distances) {
        world.place(distance);
        const calls = drawCalls(world.scene, world.camera);
        // A stopped camera draws the whole stop; the census must see it.
        expect(calls, `${width}x${height} at x=${distance.toFixed(2)}`).toBeGreaterThan(20);
        expect(calls, `${width}x${height} at x=${distance.toFixed(2)}`).toBeLessThanOrEqual(budget);
      }
    }
  } finally {
    world.destroy();
  }
}, 60000);

test('the weather layer draws at most nine fields, and every border shows two zones', () => {
  const world = buildWorld();
  try {
    for (const [width, height] of SWEEP_SHAPES) {
      world.rig.resize(width, height);
      for (let x = 0; x <= TRACK_LENGTH + 10; x += 0.5) {
        world.place(x);
        const fields = visibleFields(world.weather);
        expect(fields.length, `${width}x${height} at x=${x}`).toBeLessThanOrEqual(WEATHER_DRAW_BUDGET);
        // A field that holds particles at the camera position can never be hidden.
        for (let stratum = 0; stratum < 3; stratum++) {
          for (let zone = 0; zone < SEASONS.length; zone++) {
            const [start, end] = seasonBands(SEASONS[zone])[0];
            if (x < start || x > end) continue;
            expect(fields, `${SEASONS[zone]} at x=${x}`).toContain(stratum * SEASONS.length + zone);
          }
        }
      }
    }

    // At a season border the two neighbour bands overlap, and the next zone is
    // far outside the frame: one zone pair per stratum, never a third field.
    world.rig.resize(...BORDER_SHAPES[0]);
    for (const [border, zone] of Object.entries(BORDER_ZONE)) {
      world.place(SEASON_BORDERS[border]);
      const fields = visibleFields(world.weather);
      expect(fields, border).toHaveLength(6);
      for (let stratum = 0; stratum < 3; stratum++) {
        const zones = fields.filter(index => Math.floor(index / SEASONS.length) === stratum).map(i => i % 5);
        expect(zones.sort(), `${border} stratum ${stratum}`).toEqual([zone - 1, zone]);
      }
    }
  } finally {
    world.destroy();
  }
}, 60000);
