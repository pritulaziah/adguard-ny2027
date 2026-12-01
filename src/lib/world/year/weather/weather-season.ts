import { TRACK_LENGTH } from '../../route/route';
import { SEASON_BORDERS } from '../../route/seasons';

/** Five weather zones along the route: opening blizzard, spring pollen, summer pollen, autumn leaves, finale snow. */
export type Season = 'winter-start' | 'spring' | 'summer' | 'autumn' | 'winter-end';

export const SEASONS: Season[] = ['winter-start', 'spring', 'summer', 'autumn', 'winter-end'];

/** One x band that holds the particles of a weather zone. */
export type SeasonBand = readonly [start: number, end: number];
export type SeasonBands = readonly SeasonBand[];

/**
 * The x bands of one weather zone. Weather culling and particle placement
 * share these bands so a hidden field never holds a particle in view.
 */
export function seasonBands(season: Season): SeasonBands {
  switch (season) {
    case 'winter-start':
      return [[-14, SEASON_BORDERS.spring + 0.5]];
    case 'spring':
      return [[SEASON_BORDERS.spring - 0.5, SEASON_BORDERS.summer + 0.5]];
    case 'summer':
      return [[SEASON_BORDERS.summer - 0.5, SEASON_BORDERS.autumn + 0.5]];
    case 'autumn':
      return [[SEASON_BORDERS.autumn - 0.5, SEASON_BORDERS.winterEnd + 0.5]];
    case 'winter-end':
      return [[SEASON_BORDERS.winterEnd - 1.5, TRACK_LENGTH + 14.5]];
  }
}

/** Soft fade widths at each end of a zone so seasons cross-fade smoothly. */
export function seasonFade(season: Season): readonly [start: number, end: number] {
  switch (season) {
    case 'winter-start':
      return [0, 1.8];
    case 'winter-end':
      return [1.8, 0];
    default:
      return [1.6, 1.6];
  }
}

/** Returns one build-time x for a weather particle in the given weather zone. */
export function sampleSeasonX(season: Season, index: number, rng: () => number): number {
  const bands = seasonBands(season);
  const [start, end] = bands[index % bands.length];
  return start + rng() * (end - start);
}
