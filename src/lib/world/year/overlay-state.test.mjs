import { afterEach, expect, test } from 'vitest';
import { controlsHelpOpen } from '../../content/controls-help';
import { openStoryId } from '../../content/story-modal';
import { OverlayState } from './overlay-state.ts';

afterEach(() => {
  controlsHelpOpen.set(false);
  openStoryId.set(null);
});

test('the story dialog and the help both close the route', () => {
  const overlay = new OverlayState();
  expect(overlay.open).toBe(false);

  openStoryId.set('cow');
  expect(overlay.open).toBe(true);
  expect(overlay.story).toBe(true);
  openStoryId.set(null);

  controlsHelpOpen.set(true);
  expect(overlay.open).toBe(true);
  expect(overlay.story).toBe(false);
  controlsHelpOpen.set(false);
  expect(overlay.open).toBe(false);

  overlay.destroy();
});

test('a destroyed overlay stops reading the stores', () => {
  const overlay = new OverlayState();
  overlay.destroy();

  openStoryId.set('cow');
  expect(overlay.open).toBe(false);
});
