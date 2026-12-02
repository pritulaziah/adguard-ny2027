import { afterEach, expect, test } from 'vitest';
import { openStoryId } from '../../content/story-modal';
import { OverlayState } from './overlay-state.ts';

afterEach(() => {
  openStoryId.set(null);
});

test('the story dialog closes the route until it is dismissed', () => {
  const overlay = new OverlayState();
  expect(overlay.open).toBe(false);

  openStoryId.set('home');
  expect(overlay.open).toBe(true);
  expect(overlay.story).toBe(true);
  openStoryId.set(null);

  expect(overlay.story).toBe(false);
  expect(overlay.open).toBe(false);

  overlay.destroy();
});

test('a destroyed overlay stops reading the stores', () => {
  const overlay = new OverlayState();
  overlay.destroy();

  openStoryId.set('home');
  expect(overlay.open).toBe(false);
});

test('watch reports only a real change of the open flag', () => {
  const overlay = new OverlayState();
  const seen = [];
  const unwatch = overlay.watch(() => seen.push(overlay.open));

  openStoryId.set('home');
  openStoryId.set('home');
  openStoryId.set('quest');
  openStoryId.set(null);
  openStoryId.set(null);

  expect(seen).toEqual([true, false]);

  unwatch();
  openStoryId.set('quest');
  expect(seen).toEqual([true, false]);

  overlay.destroy();
});
