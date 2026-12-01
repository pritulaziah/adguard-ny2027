import { Color, type Scene } from 'three';
import { createWeatherField, type WeatherField } from '../../paper/paper-materials';
import type { WeatherPreset } from './weather-presets';
import { sampleSeasonX, seasonBands, seasonFade, type Season, type SeasonBands } from './weather-season';

/** A built field with the data that the culling needs. */
export interface BuiltStratum {
  field: WeatherField;
  /** The x bands of the field's particles. */
  bands: SeasonBands;
  /** The farthest z of the stratum. The view is widest at that plane. */
  farZ: number;
}

/** One parallax stratum: its depth per zone and its weather presets. */
export class WeatherStratum {
  constructor(
    private readonly depths: Record<Season, readonly [number, number]>,
    private readonly presets: Record<Season, WeatherPreset>,
  ) {}

  build(scene: Scene, season: Season, reduced: boolean, rng: () => number): BuiltStratum {
    const preset = this.presets[season];
    const [zMin, zMax] = this.depths[season];
    const { count, palette, ...options } = preset;
    const minY = preset.minY ?? 0.35;
    const spanY = preset.spanY ?? 7.4;
    const bands = seasonBands(season);
    const [bandStart, bandEnd] = bands[0];
    const [fadeStart, fadeEnd] = seasonFade(season);
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    const paletteColors = palette && palette.length > 0 ? palette.map(entry => new Color(entry)) : null;
    const colors = paletteColors ? new Float32Array(count * 3) : undefined;

    for (let i = 0; i < count; i++) {
      positions[i * 3] = sampleSeasonX(season, i, rng);
      positions[i * 3 + 1] = minY + rng() * spanY;
      positions[i * 3 + 2] = zMin + rng() * (zMax - zMin);
      seeds[i] = rng();
      if (paletteColors && colors) {
        const picked = paletteColors[Math.floor(rng() * paletteColors.length)];
        colors[i * 3] = picked.r;
        colors[i * 3 + 1] = picked.g;
        colors[i * 3 + 2] = picked.b;
      }
    }

    const field = createWeatherField(
      positions,
      seeds,
      {
        ...options,
        minX: bandStart,
        spanX: bandEnd - bandStart,
        fadeStart,
        fadeEnd,
      },
      colors,
    );
    field.speed.value = reduced ? 0 : 1;
    scene.add(field.points);
    return { field, bands, farZ: zMin };
  }
}
