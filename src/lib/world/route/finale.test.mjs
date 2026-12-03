import { expect, test } from 'vitest';
import { FINALE_MASCOTS, FINALE_TREE_X, FINALE_STORY_X, finaleCameraOffset } from './finale.ts';
import { JOURNEY_END, STORY_END } from './route.ts';

test('the final framing keeps three rewards together while the vehicle continues', () => {
  expect(finaleCameraOffset(STORY_END - 6)).toBe(0);
  expect(finaleCameraOffset(STORY_END)).toBe(1.9);
  expect(JOURNEY_END + finaleCameraOffset(JOURNEY_END)).toBeCloseTo(FINALE_TREE_X);
  const positions = Object.values(FINALE_MASCOTS);
  expect(Math.max(...positions) - Math.min(...positions)).toBeLessThan(4);
  expect(FINALE_STORY_X).toBe(JOURNEY_END);
  expect(FINALE_STORY_X - STORY_END).toBeGreaterThan(4);
});
