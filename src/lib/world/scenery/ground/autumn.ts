import { stopX } from '../../route/route';
import type { PaperCanvas } from '../../scene-context';
import { addAutumnFloor, addAutumnShrub } from './autumn-plants';

/** Low woodland plants balanced evenly across all three autumn stops. */
export function addAutumnUndergrowth(ctx: PaperCanvas): void {
  // Rare shrubs stay beside the tree trunks, away from the open story areas.
  const shrubs: Array<[number, number, number, number]> = [
    [7, -5.3, -2.05, 0.78],
    [8, 4.6, -1.92, 0.75],
    [9, 4.55, -1.88, 0.76],
  ];
  shrubs.forEach(([stop, dx, z, scale], index) => {
    addAutumnShrub(ctx, stopX(stop) + dx, z, 202610 + index * 31, scale);
  });

  // Spread mushroom and grass groups evenly across stops 7, 8, and 9.
  const floor: Array<[number, number, number, number, number]> = [
    [7, -3.95, -0.8, 0.75, 202654],
    [7, 1.45, -0.83, 1.0, 202740],
    [7, 6.65, -1.15, 0.86, 202826],
    [8, 1.55, -0.84, 0.85, 202955],
    [9, -1.55, -0.84, 0.88, 202869],
  ];
  floor.forEach(([stop, dx, z, scale, seed]) => {
    addAutumnFloor(ctx, stopX(stop) + dx, z, seed, scale);
  });
}
