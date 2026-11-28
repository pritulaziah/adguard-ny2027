import { expect, test } from 'vitest';
import { WorldPhase } from './world-phase.ts';

test('a world begins once, goes live once, and stops once', () => {
  const phase = new WorldPhase();
  expect(phase.name).toBe('idle');

  expect(phase.begin()).toBe(true);
  expect(phase.begin()).toBe(false);
  expect(phase.name).toBe('loading');

  expect(phase.markLive()).toBe(true);
  expect(phase.markLive()).toBe(false);
  expect(phase.live).toBe(true);

  expect(phase.stop()).toBe(true);
  expect(phase.stopped).toBe(true);
  expect(phase.live).toBe(false);
  expect(phase.stop()).toBe(false);
});

test('a stopped world never goes live', () => {
  const phase = new WorldPhase();
  phase.begin();
  phase.stop();

  expect(phase.markLive()).toBe(false);
  expect(phase.live).toBe(false);
  expect(phase.name).toBe('stopped');
});

test('a world that never began can still be stopped, and then cannot begin', () => {
  const phase = new WorldPhase();

  expect(phase.stop()).toBe(true);
  expect(phase.begin()).toBe(false);
  expect(phase.stopped).toBe(true);
});
