import { expect, test } from 'vitest';
import {
  DOWN_FRAMES,
  FAST_FRAME_MS,
  MAX_PIXEL_RATIO,
  MID_PIXEL_RATIO,
  MIN_PIXEL_RATIO,
  PIXEL_RATIO_STEPS,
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

test('the steps fall from the measured buffer to the last one', () => {
  expect(PIXEL_RATIO_STEPS).toEqual([1.6, 1.25, 1]);
  expect(MAX_PIXEL_RATIO).toBe(1.6);
  expect(MID_PIXEL_RATIO).toBe(1.25);
  expect(MIN_PIXEL_RATIO).toBe(1);
});

test('the starting scale follows the device ratio under the cap', () => {
  expect(pixelRatioFor(2, 0)).toBe(MAX_PIXEL_RATIO);
  expect(pixelRatioFor(1.5, 0)).toBe(1.5);
  expect(pixelRatioFor(1, 0)).toBe(1);
  expect(pixelRatioFor(2, 1)).toBe(MID_PIXEL_RATIO);
  expect(pixelRatioFor(2, 2)).toBe(MIN_PIXEL_RATIO);
  expect(pixelRatioFor(1, 1)).toBe(1);
  expect(pixelRatioFor(1, 2)).toBe(1);
  expect(pixelRatioFor(Number.NaN, 0)).toBe(1);
  expect(pixelRatioFor(0, 0)).toBe(1);
  expect(new PixelRatioGovernor(2).current).toBe(MAX_PIXEL_RATIO);
  expect(new PixelRatioGovernor(Number.NaN).current).toBe(1);
});

test('slow frames lower the buffer scale only after a full run', () => {
  const governor = new PixelRatioGovernor(2);
  expect(feed(governor, DOWN_FRAMES - 1, SLOW_FRAME_MS + 2)).toBe(null);
  expect(governor.current).toBe(MAX_PIXEL_RATIO);
  expect(governor.sample(SLOW_FRAME_MS + 2)).toBe(MID_PIXEL_RATIO);
  expect(governor.current).toBe(MID_PIXEL_RATIO);
});

test('a second slow run lowers the scale to the last step', () => {
  const governor = new PixelRatioGovernor(2);
  expect(feed(governor, DOWN_FRAMES, SLOW_FRAME_MS + 2)).toBe(MID_PIXEL_RATIO);
  expect(feed(governor, DOWN_FRAMES, SLOW_FRAME_MS + 2)).toBe(MIN_PIXEL_RATIO);
  expect(governor.current).toBe(MIN_PIXEL_RATIO);
  // The last step has no cheaper place to go.
  expect(feed(governor, DOWN_FRAMES, SLOW_FRAME_MS + 2)).toBe(null);
  expect(governor.current).toBe(MIN_PIXEL_RATIO);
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
  expect(governor.current).toBe(MID_PIXEL_RATIO);
  expect(feed(governor, UP_FRAMES - 1, FAST_FRAME_MS - 2)).toBe(null);
  expect(governor.current).toBe(MID_PIXEL_RATIO);
  expect(governor.sample(FAST_FRAME_MS - 2)).toBe(MAX_PIXEL_RATIO);
  expect(governor.current).toBe(MAX_PIXEL_RATIO);
});

test('fast frames raise the scale one step at a time', () => {
  const governor = new PixelRatioGovernor(2);
  feed(governor, DOWN_FRAMES * 2, 33);
  expect(governor.current).toBe(MIN_PIXEL_RATIO);
  expect(feed(governor, UP_FRAMES, FAST_FRAME_MS - 2)).toBe(MID_PIXEL_RATIO);
  expect(feed(governor, UP_FRAMES, FAST_FRAME_MS - 2)).toBe(MAX_PIXEL_RATIO);
  expect(governor.current).toBe(MAX_PIXEL_RATIO);
  // The full buffer is the top step, so another fast run reports no change.
  expect(feed(governor, UP_FRAMES, FAST_FRAME_MS - 2)).toBe(null);
});

test('one long stall is a single slow frame, not a run', () => {
  const governor = new PixelRatioGovernor(2);
  expect(governor.sample(5000)).toBe(null);
  expect(governor.current).toBe(MAX_PIXEL_RATIO);
  // One stall and 58 slow frames are still 59 frames, not the 60 that lower it.
  expect(feed(governor, DOWN_FRAMES - 2, 33)).toBe(null);
  expect(governor.current).toBe(MAX_PIXEL_RATIO);
  expect(governor.sample(33)).toBe(MID_PIXEL_RATIO);
  expect(governor.sample(0)).toBe(null);
  expect(governor.sample(-4)).toBe(null);
});

test('a device that cannot finish a frame still reaches the last step', () => {
  const governor = new PixelRatioGovernor(2);
  // The software renderer measured 326 ms per frame at the full buffer.
  expect(feed(governor, DOWN_FRAMES * 2, 326)).toBe(MIN_PIXEL_RATIO);
  expect(governor.current).toBe(MIN_PIXEL_RATIO);
});

test('a screen with another device ratio keeps the chosen quality step', () => {
  const governor = new PixelRatioGovernor(2);
  feed(governor, DOWN_FRAMES, 33);
  expect(governor.current).toBe(MID_PIXEL_RATIO);
  // A higher device ratio cannot show more than the middle step.
  expect(governor.setDeviceRatio(3)).toBe(false);
  expect(governor.current).toBe(MID_PIXEL_RATIO);
  expect(governor.setDeviceRatio(1)).toBe(true);
  expect(governor.current).toBe(1);
  expect(governor.setDeviceRatio(1)).toBe(false);
  expect(governor.setDeviceRatio(2.5)).toBe(true);
  expect(governor.current).toBe(MID_PIXEL_RATIO);
});

test('a device that cannot draw more pixels reports no change', () => {
  const governor = new PixelRatioGovernor(1);
  expect(feed(governor, DOWN_FRAMES, 33)).toBe(null);
  expect(governor.current).toBe(1);
  // The step is still remembered, so a screen with a higher ratio starts low.
  expect(governor.setDeviceRatio(2)).toBe(true);
  expect(governor.current).toBe(MID_PIXEL_RATIO);
});
