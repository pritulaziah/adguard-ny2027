import { expect, test } from 'vitest';
import {
  DOWN_FRAMES,
  FAST_FRAME_MS,
  LOW_PIXEL_RATIO,
  MAX_PIXEL_RATIO,
  PixelRatioGovernor,
  SLOW_FRAME_MS,
  UP_FRAMES,
  pixelRatioFor,
} from './pixel-ratio-governor.ts';

/** Feeds one interval for every frame in a run. */
function feed(governor, frames, frameMs) {
  let result = null;
  for (let index = 0; index < frames; index++) result = governor.sample(frameMs) ?? result;
  return result;
}

test('the starting scale follows the device ratio under the cap', () => {
  expect(MAX_PIXEL_RATIO).toBe(1.6);
  expect(LOW_PIXEL_RATIO).toBe(1.25);
  expect(pixelRatioFor(2, false)).toBe(MAX_PIXEL_RATIO);
  expect(pixelRatioFor(1.5, false)).toBe(1.5);
  expect(pixelRatioFor(1, false)).toBe(1);
  expect(pixelRatioFor(2, true)).toBe(LOW_PIXEL_RATIO);
  expect(pixelRatioFor(1, true)).toBe(1);
  expect(pixelRatioFor(Number.NaN, false)).toBe(1);
  expect(pixelRatioFor(0, false)).toBe(1);
  expect(new PixelRatioGovernor(2).current).toBe(MAX_PIXEL_RATIO);
  expect(new PixelRatioGovernor(Number.NaN).current).toBe(1);
});

test('slow frames lower the buffer scale only after a full run', () => {
  const governor = new PixelRatioGovernor(2);
  expect(feed(governor, DOWN_FRAMES - 1, SLOW_FRAME_MS + 2)).toBe(null);
  expect(governor.current).toBe(MAX_PIXEL_RATIO);
  expect(governor.sample(SLOW_FRAME_MS + 2)).toBe(LOW_PIXEL_RATIO);
  expect(governor.current).toBe(LOW_PIXEL_RATIO);
});

test('one fast frame breaks the run, so a single hitch never lowers the scale', () => {
  const governor = new PixelRatioGovernor(2);
  feed(governor, DOWN_FRAMES - 1, 33);
  expect(governor.sample(8)).toBe(null);
  expect(feed(governor, DOWN_FRAMES - 1, 33)).toBe(null);
  expect(governor.current).toBe(MAX_PIXEL_RATIO);
});

test('the dead band holds the scale and forgets both runs', () => {
  const governor = new PixelRatioGovernor(2);
  feed(governor, DOWN_FRAMES - 1, 33);
  expect(governor.sample((SLOW_FRAME_MS + FAST_FRAME_MS) / 2)).toBe(null);
  expect(governor.sample(33)).toBe(null);
  expect(governor.current).toBe(MAX_PIXEL_RATIO);
});

test('the lower scale returns only after a long run of fast frames', () => {
  const governor = new PixelRatioGovernor(2);
  feed(governor, DOWN_FRAMES, 33);
  expect(governor.current).toBe(LOW_PIXEL_RATIO);
  expect(feed(governor, UP_FRAMES - 1, FAST_FRAME_MS - 2)).toBe(null);
  expect(governor.current).toBe(LOW_PIXEL_RATIO);
  expect(governor.sample(FAST_FRAME_MS - 2)).toBe(MAX_PIXEL_RATIO);
  expect(governor.current).toBe(MAX_PIXEL_RATIO);
});

test('one long stall is a single slow frame, not a run', () => {
  const governor = new PixelRatioGovernor(2);
  expect(governor.sample(5000)).toBe(null);
  expect(governor.current).toBe(MAX_PIXEL_RATIO);
  // One stall and 58 slow frames are still 59 frames, not the 60 that lower it.
  expect(feed(governor, DOWN_FRAMES - 2, 33)).toBe(null);
  expect(governor.current).toBe(MAX_PIXEL_RATIO);
  expect(governor.sample(33)).toBe(LOW_PIXEL_RATIO);
  expect(governor.sample(0)).toBe(null);
  expect(governor.sample(-4)).toBe(null);
});

test('a device that cannot finish a frame still reaches the lower scale', () => {
  const governor = new PixelRatioGovernor(2);
  // The software renderer measured 326 ms per frame at the full buffer.
  expect(feed(governor, DOWN_FRAMES, 326)).toBe(LOW_PIXEL_RATIO);
  expect(governor.current).toBe(LOW_PIXEL_RATIO);
});

test('a screen with another device ratio keeps the chosen quality step', () => {
  const governor = new PixelRatioGovernor(2);
  feed(governor, DOWN_FRAMES, 33);
  expect(governor.current).toBe(LOW_PIXEL_RATIO);
  // A higher device ratio cannot show more than the low step.
  expect(governor.setDeviceRatio(3)).toBe(false);
  expect(governor.current).toBe(LOW_PIXEL_RATIO);
  expect(governor.setDeviceRatio(1)).toBe(true);
  expect(governor.current).toBe(1);
  expect(governor.setDeviceRatio(1)).toBe(false);
  expect(governor.setDeviceRatio(2.5)).toBe(true);
  expect(governor.current).toBe(LOW_PIXEL_RATIO);
});

test('a device that cannot draw more pixels reports no change', () => {
  const governor = new PixelRatioGovernor(1);
  expect(feed(governor, DOWN_FRAMES, 33)).toBe(null);
  expect(governor.current).toBe(1);
  // The step is still remembered, so a screen with a higher ratio starts low.
  expect(governor.setDeviceRatio(2)).toBe(true);
  expect(governor.current).toBe(LOW_PIXEL_RATIO);
});
