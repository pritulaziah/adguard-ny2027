import { MIDGROUND_DEPTHS, type WeatherPreset } from './weather-presets';
import type { Season } from './weather-season';
import { WeatherStratum } from './weather-stratum';

const MIDGROUND_PRESETS: Record<Season, WeatherPreset> = {
  'winter-start': {
    count: 260,
    color: '#fff9e9',
    palette: ['#ffffff', '#f5f8fc', '#fff9eb'],
    size: 5.6,
    sizeRange: 0.7,
    fallMin: 0.52,
    fallRange: 0.58,
    windX: -2.15,
    driftAmp: 0.52,
    driftFreq: 1.35,
    gustAmp: 0.38,
    gustFreq: 0.72,
    opacity: 0.85,
  },
  spring: {
    count: 130,
    color: '#fae9a2',
    palette: ['#fae9a2', '#f8dcd4', '#fff5cf', '#e4edb8'],
    size: 4.6,
    sizeRange: 0.55,
    fallMin: -0.01,
    fallRange: 0.12,
    windX: 0.18,
    driftAmp: 0.38,
    driftFreq: 0.6,
    opacity: 0.76,
  },
  summer: {
    count: 110,
    color: '#ffdf66',
    palette: ['#ffdf66', '#fff2ba'],
    size: 4.8,
    sizeRange: 0.65,
    fallMin: -0.05,
    fallRange: 0.1,
    windX: 0.16,
    driftAmp: 0.34,
    driftFreq: 0.55,
    opacity: 0.82,
  },
  autumn: {
    count: 48,
    color: '#eab570',
    palette: ['#dc7d42', '#e8ab4e', '#c6583e', '#eac364', '#d18b42'],
    size: 16.0,
    sizeRange: 0.5,
    fallMin: 0.28,
    fallRange: 0.36,
    windX: -2.25,
    driftAmp: 0.55,
    driftFreq: 1.3,
    gustAmp: 0.42,
    gustFreq: 0.78,
    opacity: 0.92,
    shape: 'leaf',
    spin: 1.9,
  },
  'winter-end': {
    count: 120,
    color: '#fffbf0',
    palette: ['#ffffff', '#fffbf0', '#f1f5fb'],
    size: 4.8,
    sizeRange: 0.65,
    fallMin: 0.2,
    fallRange: 0.24,
    windX: -0.28,
    driftAmp: 0.3,
    driftFreq: 0.72,
    opacity: 0.78,
  },
};

export class MidgroundStratum extends WeatherStratum {
  constructor() {
    super(MIDGROUND_DEPTHS, MIDGROUND_PRESETS);
  }
}
