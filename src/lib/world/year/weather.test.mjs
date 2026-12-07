import { expect, test } from 'vitest';
import * as THREE from 'three';
import { seeded } from '../random.ts';
import { TRACK_LENGTH } from '../route/route.ts';
import { SEASON_BORDERS } from '../route/seasons.ts';
import { WeatherLayer } from './weather/weather-layer.ts';
import { SEASONS, sampleSeasonX, seasonBands } from './weather/weather-season.ts';

/** The camera poses in the tests match the route framing: z = STORY_Z + 8.35. */
function cameraAt(x) {
  const camera = new THREE.PerspectiveCamera(55, 1.6, 0.1, 200);
  camera.position.set(x, 2.55, 6.12);
  return camera;
}

function visibleZones(layer) {
  const zones = new Set();
  for (let i = 0; i < layer.fields.length; i++) {
    if (layer.fields[i].points.visible) zones.add(SEASONS[i % SEASONS.length]);
  }
  return [...zones];
}

test('the weather layer builds three strata for five weather zones without rain', () => {
  const scene = new THREE.Scene();
  const layer = new WeatherLayer(scene, false, seeded(1));

  expect(SEASONS).toEqual(['winter-start', 'spring', 'summer', 'autumn', 'winter-end']);
  expect(layer.fields).toHaveLength(15);
  expect(scene.children).toHaveLength(15);
  for (const field of layer.fields) {
    expect(field.points.count).toBeGreaterThanOrEqual(10);
    expect(field.points.visible).toBe(true);
    expect(field.speed.value).toBe(1);
  }
});

test('reduced motion stops every weather field', () => {
  const layer = new WeatherLayer(new THREE.Scene(), true, seeded(2));

  for (const field of layer.fields) expect(field.speed.value).toBe(0);
});

test('summer pollen uses two colours in every stratum', () => {
  const layer = new WeatherLayer(new THREE.Scene(), false, seeded(6));
  // Fields are built stratum by stratum, and every stratum holds the five zones.
  for (const index of [2, 7, 12]) {
    const palette = new Set();
    const array = layer.fields[index].points.material.colorNode.value.array;
    for (let i = 0; i < array.length; i += 3) {
      palette.add(`${array[i].toFixed(3)}, ${array[i + 1].toFixed(3)}, ${array[i + 2].toFixed(3)}`);
    }
    expect(palette.size, `field ${index}`).toBe(2);
  }
});

test('destroy removes the fields and their sprites', () => {
  const scene = new THREE.Scene();
  const layer = new WeatherLayer(scene, false, seeded(3));

  layer.destroy();

  expect(layer.fields).toHaveLength(0);
  expect(scene.children).toHaveLength(0);
});

test('each weather zone starts inside its route window', () => {
  const low = () => 0;
  expect(sampleSeasonX('winter-start', 0, low)).toBe(-14);
  expect(sampleSeasonX('spring', 0, low)).toBe(SEASON_BORDERS.spring - 0.5);
  expect(sampleSeasonX('summer', 0, low)).toBe(SEASON_BORDERS.summer - 0.5);
  expect(sampleSeasonX('autumn', 0, low)).toBe(SEASON_BORDERS.autumn - 0.5);
  expect(sampleSeasonX('winter-end', 0, low)).toBe(SEASON_BORDERS.winterEnd - 1.5);
});

test('the weather bands match the particle placement', () => {
  expect(seasonBands('winter-start')).toEqual([[-14, SEASON_BORDERS.spring + 0.5]]);
  expect(seasonBands('spring')).toEqual([[SEASON_BORDERS.spring - 0.5, SEASON_BORDERS.summer + 0.5]]);
  expect(seasonBands('summer')).toEqual([[SEASON_BORDERS.summer - 0.5, SEASON_BORDERS.autumn + 0.5]]);
  expect(seasonBands('autumn')).toEqual([[SEASON_BORDERS.autumn - 0.5, SEASON_BORDERS.winterEnd + 0.5]]);
  expect(seasonBands('winter-end')).toEqual([[SEASON_BORDERS.winterEnd - 1.5, TRACK_LENGTH + 14.5]]);

  const high = () => 1 - 1e-9;
  for (const season of SEASONS) {
    const bands = seasonBands(season);
    for (let index = 0; index < 4; index++) {
      const x = sampleSeasonX(season, index, high);
      expect(
        bands.some(([start, end]) => x >= start && x <= end),
        `${season} particle ${index}`,
      ).toBe(true);
    }
  }
});

test('only the weather fields that reach the view stay in the draw list', () => {
  const layer = new WeatherLayer(new THREE.Scene(), false, seeded(4));

  layer.update(cameraAt(0));
  expect(visibleZones(layer)).toEqual(['winter-start']);

  layer.update(cameraAt((SEASON_BORDERS.summer + SEASON_BORDERS.autumn) / 2));
  expect(visibleZones(layer)).toContain('summer');
  expect(visibleZones(layer)).not.toContain('winter-start');
  expect(visibleZones(layer)).not.toContain('winter-end');

  // This view is wholly beyond the last season border, independent of finale length.
  layer.update(cameraAt(SEASON_BORDERS.winterEnd + 24));
  expect(visibleZones(layer)).toEqual(['winter-end']);
});

test('a hidden field keeps its buffers and returns to the draw list', () => {
  const scene = new THREE.Scene();
  const layer = new WeatherLayer(scene, false, seeded(5));
  const counts = layer.fields.map(field => field.points.count);

  layer.update(cameraAt(40));
  expect(layer.fields[0].points.visible).toBe(false);
  expect(layer.fields[0].points.count).toBe(counts[0]);
  expect(scene.children).toHaveLength(15);

  layer.update(cameraAt(0));
  expect(layer.fields[0].points.visible).toBe(true);
  expect(layer.fields.map(field => field.points.count)).toEqual(counts);
});

test('phone weather draws fewer and smaller particles without rebuilding the fields', () => {
  const layer = new WeatherLayer(new THREE.Scene(), false, seeded(7));
  const fields = layer.fields.map(field => ({
    field,
    count: field.points.count,
    material: field.points.material,
    positions: field.points.material.positionNode,
    colors: field.points.material.colorNode,
  }));

  layer.resize(412, 915);
  const portraitCounts = layer.fields.map(field => field.points.count);
  for (const original of fields) {
    expect(original.field.points.count).toBeGreaterThan(0);
    expect(original.field.points.count).toBeLessThan(original.count * 0.6);
    expect(original.field.sizeScale).toBeLessThan(0.8);
    expect(original.field.points.material).toBe(original.material);
    expect(original.field.points.material.positionNode).toBe(original.positions);
    expect(original.field.points.material.colorNode).toBe(original.colors);
  }

  layer.resize(915, 412);
  expect(layer.fields.map(field => field.points.count)).toEqual(portraitCounts);
  layer.resize(1440, 900);
  expect(layer.fields.map(field => field.points.count)).toEqual(fields.map(field => field.count));
  for (const field of layer.fields) expect(field.sizeScale).toBe(1);
  layer.destroy();
});

test('resizing weather preserves reduced motion and each world owns its quality', () => {
  const mobile = new WeatherLayer(new THREE.Scene(), true, seeded(8));
  const desktop = new WeatherLayer(new THREE.Scene(), false, seeded(8));
  const counts = desktop.fields.map(field => field.points.count);
  mobile.resize(320, 568);
  expect(desktop.fields.map(field => field.points.count)).toEqual(counts);
  for (const field of mobile.fields) expect(field.speed.value).toBe(0);
  mobile.destroy();
  desktop.destroy();
});
