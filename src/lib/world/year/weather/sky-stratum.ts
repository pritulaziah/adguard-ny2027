import { SKY_DEPTHS, type WeatherPreset } from './weather-presets';
import type { Season } from './weather-season';
import { WeatherStratum } from './weather-stratum';

const SKY_PRESETS: Record<Season, WeatherPreset> = {
  'winter-start': {
    count: 220,
    color: '#f5f2e8',
    palette: ['#ffffff', '#eef4fa', '#f6f2e8'],
    size: 3.4,
    sizeRange: 0.6,
    fallMin: 0.36,
    fallRange: 0.42,
    windX: -1.45,
    driftAmp: 0.35,
    driftFreq: 1.1,
    gustAmp: 0.25,
    gustFreq: 0.65,
    opacity: 0.65,
    spanY: 9.0,
  },
  spring: {
    count: 110,
    color: '#f8e8a8',
    palette: ['#f8e8a8', '#f5dcd3', '#fff4cc', '#e8efc4'],
    size: 2.8,
    sizeRange: 0.5,
    fallMin: -0.02,
    fallRange: 0.08,
    windX: 0.14,
    driftAmp: 0.28,
    driftFreq: 0.52,
    opacity: 0.52,
    spanY: 8.6,
  },
  summer: {
    count: 100,
    color: '#ffe169',
    palette: ['#ffe169', '#fff3bd'],
    size: 3.0,
    sizeRange: 0.55,
    fallMin: -0.04,
    fallRange: 0.08,
    windX: 0.12,
    driftAmp: 0.26,
    driftFreq: 0.48,
    opacity: 0.62,
    spanY: 8.6,
  },
  autumn: {
    count: 18,
    color: '#e5b374',
    palette: ['#d97b43', '#e6a64c', '#c3573f', '#e5be62', '#cf8945'],
    size: 11.5,
    sizeRange: 0.45,
    fallMin: 0.22,
    fallRange: 0.28,
    windX: -1.75,
    driftAmp: 0.42,
    driftFreq: 1.15,
    gustAmp: 0.3,
    gustFreq: 0.7,
    opacity: 0.8,
    spanY: 8.6,
    shape: 'leaf',
    spin: 1.6,
  },
  'winter-end': {
    count: 110,
    color: '#f8f5ec',
    palette: ['#ffffff', '#f8f5ec', '#eef4fa'],
    size: 3.0,
    sizeRange: 0.55,
    fallMin: 0.14,
    fallRange: 0.18,
    windX: -0.22,
    driftAmp: 0.22,
    driftFreq: 0.58,
    opacity: 0.55,
    spanY: 9.0,
  },
};

export class SkyStratum extends WeatherStratum {
  constructor() {
    super(SKY_DEPTHS, SKY_PRESETS);
  }
}
