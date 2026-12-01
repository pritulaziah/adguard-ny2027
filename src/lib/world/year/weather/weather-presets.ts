import type { WeatherFieldOptions } from '../../paper/paper-materials';
import type { Season } from './weather-season';

export interface WeatherPreset extends WeatherFieldOptions {
  count: number;
}

export const SKY_DEPTHS: Record<Season, readonly [number, number]> = {
  'winter-start': [-6.2, -2.8],
  spring: [-5.8, -2.6],
  summer: [-5.8, -2.6],
  autumn: [-5.8, -2.6],
  'winter-end': [-6.2, -2.8],
};

export const MIDGROUND_DEPTHS: Record<Season, readonly [number, number]> = {
  'winter-start': [-1.9, 0.8],
  spring: [-1.9, 0.8],
  summer: [-1.9, 0.8],
  autumn: [-1.9, 0.8],
  'winter-end': [-1.9, 0.8],
};

export const FOREGROUND_DEPTHS: Record<Season, readonly [number, number]> = {
  'winter-start': [2.05, 3.35],
  spring: [2.05, 3.35],
  summer: [2.05, 3.35],
  autumn: [2.05, 3.35],
  'winter-end': [2.05, 3.35],
};
