import { FINALE_TREE_X } from '../../route/finale';
import type { PaperCanvas } from '../../scene-context';
import { drawGift, type GiftColors, type GiftPattern } from './gift';

export interface FinaleGiftSpec {
  dx: number;
  width: number;
  height: number;
  pattern: GiftPattern;
  palette: keyof typeof PALETTES;
}

const PALETTES: Record<string, GiftColors> = {
  burgundy: {
    paper: '#b65f59',
    lid: '#ca726a',
    fold: '#984c48',
    ribbon: '#f2dfad',
    ribbonFold: '#c9b37f',
    accent: '#d6897f',
  },
  terracotta: {
    paper: '#bd796d',
    lid: '#d08d7b',
    fold: '#a66660',
    ribbon: '#f1dfb5',
    ribbonFold: '#c6b087',
    accent: '#dba192',
  },
  gold: {
    paper: '#d7bd85',
    lid: '#e7cf98',
    fold: '#bb9c68',
    ribbon: '#6f967e',
    ribbonFold: '#51765f',
    accent: '#f0dda8',
  },
  pine: {
    paper: '#6f927a',
    lid: '#85a78e',
    fold: '#557862',
    ribbon: '#edd59d',
    ribbonFold: '#c1a579',
    accent: '#98b79f',
  },
  spruce: {
    paper: '#5e816e',
    lid: '#749883',
    fold: '#486857',
    ribbon: '#d97f6c',
    ribbonFold: '#b36152',
    accent: '#87aa95',
  },
  slate: {
    paper: '#83a2a8',
    lid: '#9db8be',
    fold: '#698891',
    ribbon: '#c98678',
    ribbonFold: '#a46961',
    accent: '#b4cbd0',
  },
  cream: {
    paper: '#efe3c9',
    lid: '#f7edd8',
    fold: '#d3c5a8',
    ribbon: '#b9645c',
    ribbonFold: '#944d47',
    accent: '#dfd1b3',
  },
  plum: {
    paper: '#946b7d',
    lid: '#aa8193',
    fold: '#785264',
    ribbon: '#f0d9a3',
    ribbonFold: '#c4ab76',
    accent: '#bd97a7',
  },
};

export interface GiftPlane {
  name: string;
  z: number;
  gifts: readonly FinaleGiftSpec[];
}

/** Two non-overlapping depth planes of 12 varied New Year parcels baked into two static meshes. */
export const FINALE_GIFT_PLANES: readonly GiftPlane[] = [
  {
    name: 'paper-finale-gifts-back',
    z: -1.72,
    gifts: [
      { dx: -3.26, width: 0.56, height: 0.66, pattern: 'stripes', palette: 'spruce' },
      { dx: -2.44, width: 0.68, height: 0.48, pattern: 'cross', palette: 'burgundy' },
      { dx: -0.76, width: 0.58, height: 0.56, pattern: 'dots', palette: 'pine' },
      { dx: 0.76, width: 0.62, height: 0.54, pattern: 'plain', palette: 'slate' },
      { dx: 2.46, width: 0.68, height: 0.46, pattern: 'cross', palette: 'terracotta' },
      { dx: 3.28, width: 0.54, height: 0.62, pattern: 'dots', palette: 'plum' },
    ],
  },
  {
    name: 'paper-finale-gifts-front',
    z: -0.62,
    gifts: [
      { dx: -2.92, width: 0.44, height: 0.28, pattern: 'dots', palette: 'cream' },
      { dx: -2.24, width: 0.52, height: 0.36, pattern: 'plain', palette: 'gold' },
      { dx: -0.76, width: 0.44, height: 0.26, pattern: 'cross', palette: 'terracotta' },
      { dx: 0.76, width: 0.48, height: 0.28, pattern: 'stripes', palette: 'gold' },
      { dx: 2.24, width: 0.5, height: 0.38, pattern: 'plain', palette: 'pine' },
      { dx: 2.92, width: 0.42, height: 0.26, pattern: 'dots', palette: 'cream' },
    ],
  },
];

/** Builds all finale gifts as two non-overlapping static paper batches around the tree and mascots. */
export function addFinaleGifts(ctx: PaperCanvas): void {
  for (const plane of FINALE_GIFT_PLANES) {
    const batch = ctx.detail(plane.name, { x: FINALE_TREE_X, z: plane.z });
    for (const spec of plane.gifts) {
      const node = batch.child(spec.dx, 0, 0);
      drawGift(node, spec.width, spec.height, PALETTES[spec.palette], spec.pattern);
    }
  }
}
