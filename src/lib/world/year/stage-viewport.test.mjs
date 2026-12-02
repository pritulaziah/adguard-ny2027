import { afterEach, expect, test, vi } from 'vitest';
import { DOWN_FRAMES, MAX_PIXEL_RATIO, MID_PIXEL_RATIO, SLOW_FRAME_MS } from './pixel-ratio-governor.ts';
import { StageViewport } from './stage-viewport.ts';

// The stage viewport holds the only ResizeObserver and the drawing buffer
// scale. These tests drive it without Svelte and without a browser.
class FakeResizeObserver {
  static all = [];
  constructor(callback) {
    this.callback = callback;
    this.disconnected = false;
    FakeResizeObserver.all.push(this);
  }
  observe(element) {
    this.element = element;
  }
  disconnect() {
    this.disconnected = true;
  }
  trigger() {
    this.callback([]);
  }
}

function stubObserver() {
  FakeResizeObserver.all = [];
  vi.stubGlobal('ResizeObserver', FakeResizeObserver);
  return () => FakeResizeObserver.all.at(-1);
}

function fakeBuffer() {
  return {
    ratios: [],
    sizes: [],
    setPixelRatio(ratio) {
      this.ratios.push(ratio);
    },
    setSize(width, height, updateStyle) {
      this.sizes.push({ width, height, updateStyle });
    },
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

test('the viewport measures the stage once and sizes the buffer and the world', () => {
  const observer = stubObserver();
  const host = { clientWidth: 1000, clientHeight: 600 };
  const buffer = fakeBuffer();
  const boxes = [];

  const viewport = new StageViewport({
    host,
    buffer,
    deviceRatio: () => 2,
    onResize: box => boxes.push(box),
  });

  expect(viewport.size).toEqual({ width: 1000, height: 600 });
  expect(viewport.ratio).toBe(MAX_PIXEL_RATIO);
  expect(buffer.ratios).toEqual([MAX_PIXEL_RATIO]);
  expect(buffer.sizes).toEqual([{ width: 1000, height: 600, updateStyle: false }]);
  expect(boxes).toEqual([{ width: 1000, height: 600 }]);
  expect(observer().element).toBe(host);
});

test('a stage change updates the buffer and the world together', () => {
  const observer = stubObserver();
  const host = { clientWidth: 1000, clientHeight: 600 };
  const buffer = fakeBuffer();
  const boxes = [];
  const viewport = new StageViewport({
    host,
    buffer,
    deviceRatio: () => 1,
    onResize: box => boxes.push(box),
  });

  host.clientWidth = 1280;
  host.clientHeight = 720;
  observer().trigger();

  expect(viewport.size).toEqual({ width: 1280, height: 720 });
  expect(buffer.sizes.at(-1)).toEqual({ width: 1280, height: 720, updateStyle: false });
  expect(boxes.at(-1)).toEqual({ width: 1280, height: 720 });
});

test('a stage without a size waits for a real box', () => {
  const observer = stubObserver();
  const host = { clientWidth: 0, clientHeight: 0 };
  const buffer = fakeBuffer();
  const boxes = [];

  const viewport = new StageViewport({
    host,
    buffer,
    deviceRatio: () => 2,
    onResize: box => boxes.push(box),
  });

  expect(viewport.size).toBe(null);
  expect(buffer.ratios).toEqual([]);
  expect(buffer.sizes).toEqual([]);
  expect(boxes).toEqual([]);

  host.clientWidth = 640;
  host.clientHeight = 360;
  observer().trigger();

  expect(viewport.size).toEqual({ width: 640, height: 360 });
  expect(buffer.sizes).toEqual([{ width: 640, height: 360, updateStyle: false }]);
});

test('a run of slow frames lowers the scale and resizes the buffer once', () => {
  stubObserver();
  const host = { clientWidth: 1600, clientHeight: 900 };
  const buffer = fakeBuffer();
  const viewport = new StageViewport({ host, buffer, deviceRatio: () => 2 });

  for (let index = 0; index < DOWN_FRAMES; index++) viewport.sample(SLOW_FRAME_MS + 2);

  expect(viewport.ratio).toBe(MID_PIXEL_RATIO);
  expect(buffer.ratios.at(-1)).toBe(MID_PIXEL_RATIO);
  expect(buffer.sizes).toEqual([
    { width: 1600, height: 900, updateStyle: false },
    { width: 1600, height: 900, updateStyle: false },
  ]);
});

test('a steady frame never touches the drawing buffer', () => {
  stubObserver();
  const host = { clientWidth: 800, clientHeight: 450 };
  const buffer = fakeBuffer();
  const viewport = new StageViewport({ host, buffer, deviceRatio: () => 2 });

  for (let index = 0; index < 30; index++) viewport.sample(16.7);

  expect(buffer.ratios).toEqual([MAX_PIXEL_RATIO]);
  expect(buffer.sizes).toHaveLength(1);
});

test('a screen with another device ratio keeps the chosen step on the next sync', () => {
  const observer = stubObserver();
  const host = { clientWidth: 800, clientHeight: 450 };
  const buffer = fakeBuffer();
  let device = 2;
  const viewport = new StageViewport({ host, buffer, deviceRatio: () => device });

  expect(viewport.ratio).toBe(MAX_PIXEL_RATIO);
  device = 1;
  observer().trigger();

  expect(viewport.ratio).toBe(1);
  expect(buffer.ratios.at(-1)).toBe(1);
  expect(buffer.sizes.at(-1)).toEqual({ width: 800, height: 450, updateStyle: false });
});

test('the viewport stops its observer on teardown', () => {
  const observer = stubObserver();
  const viewport = new StageViewport({
    host: { clientWidth: 800, clientHeight: 450 },
    buffer: fakeBuffer(),
    deviceRatio: () => 1,
  });

  viewport.disconnect();

  expect(observer().disconnected).toBe(true);
});
