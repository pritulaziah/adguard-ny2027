import { expect, test, vi } from 'vitest';
import * as THREE from 'three';
import { PORTRAIT_LOAD_AHEAD, PortraitLoad } from './portrait-load.ts';
import { STORY_END } from '../../route/route.ts';

const WINDOW_START = STORY_END - PORTRAIT_LOAD_AHEAD;

function fakeRequest() {
  return vi.fn(async _name => new THREE.Texture());
}

test('the portraits wait until the route comes near the finale', () => {
  const request = fakeRequest();
  const portraits = new PortraitLoad(request);
  portraits.load(0);
  portraits.load(WINDOW_START - 0.01);
  expect(request).not.toHaveBeenCalled();
  expect(portraits.started).toBe(false);
});

test('every portrait starts once when the route enters the window', async () => {
  const request = fakeRequest();
  const portraits = new PortraitLoad(request);
  portraits.load(WINDOW_START);
  portraits.load(STORY_END);
  expect(portraits.started).toBe(true);
  expect(request).toHaveBeenCalledTimes(3);
  expect(request.mock.calls.map(([name]) => name).sort()).toEqual(['agnar', 'diana', 'tengu']);
  const pictures = await Promise.all(Object.values(portraits.textures));
  expect(pictures).toHaveLength(3);
  for (const picture of pictures) expect(picture).toBeInstanceOf(THREE.Texture);
});

test('a failed portrait rejects alone and the other two still arrive', async () => {
  const request = vi.fn(async name => {
    if (name === 'tengu') throw new Error('offline');
    return new THREE.Texture();
  });
  const portraits = new PortraitLoad(request);
  portraits.load(STORY_END);
  await expect(portraits.textures.tengu).rejects.toThrow('offline');
  await expect(portraits.textures.agnar).resolves.toBeInstanceOf(THREE.Texture);
  await expect(portraits.textures.diana).resolves.toBeInstanceOf(THREE.Texture);
});

test('a late load call after a failure starts nothing again', async () => {
  const request = vi.fn(async () => {
    throw new Error('offline');
  });
  const portraits = new PortraitLoad(request);
  portraits.load(STORY_END);
  const settled = await Promise.allSettled(Object.values(portraits.textures));
  expect(settled.map(result => result.status)).toEqual(['rejected', 'rejected', 'rejected']);
  portraits.load(STORY_END);
  expect(request).toHaveBeenCalledTimes(3);
});
