import { expect, test } from 'vitest';
import { JourneyMotion, JOURNEY_END, STOP_SPACING, STORY_END, stopX } from './route.ts';
import { SEASON_BORDERS } from './seasons.ts';

const start = SEASON_BORDERS.winterEnd;
const handoff = start + (JOURNEY_END - start) * 0.4;

test('the finale interval is shorter while all nine stories retain their spacing', () => {
  for (let stop = 1; stop < 10; stop++) expect(stopX(stop) - stopX(stop - 1)).toBeCloseTo(STOP_SPACING);
  expect(STORY_END - stopX(9)).toBeLessThan(STOP_SPACING * 0.7);
  expect(JOURNEY_END - STORY_END).toBeLessThanOrEqual(3);
});

test('the reader can stop and reverse immediately before forty percent of the last scene', () => {
  const motion = new JourneyMotion();
  motion.seek(handoff - 0.01);
  expect(motion.committedToFinale).toBe(false);
  expect(motion.scroll(-0.1)).toBe(true);
});

test.each([30, 60, 120])('crossing forty percent finishes automatically at %ifps without scrolling to the end', hz => {
  const motion = new JourneyMotion();
  motion.seek(handoff - 0.1);
  motion.scroll(0.12);
  expect(motion.target).toBeLessThan(JOURNEY_END);
  let committed = false;
  for (let frame = 0; frame < hz * 10; frame++) {
    motion.step(1 / hz);
    if (motion.committedToFinale) {
      committed = true;
      expect(motion.target).toBe(JOURNEY_END);
      expect(motion.scroll(-1)).toBe(false);
    }
  }
  expect(committed).toBe(true);
  expect(motion.finished).toBe(true);
});

test('landing exactly on the forty-percent boundary also starts the automatic finale', () => {
  const motion = new JourneyMotion();
  motion.seek(handoff - 0.1);
  motion.scroll(0.1);
  for (let frame = 0; frame < 600; frame++) motion.step(1 / 60);
  expect(motion.committedToFinale).toBe(true);
  expect(motion.finished).toBe(true);
  motion.reset();
  expect(motion.committedToFinale).toBe(false);
});
