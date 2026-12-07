import { afterEach, expect, test, vi } from 'vitest';
import * as THREE from 'three';
import { FigureInteractions } from './figure-interactions.ts';

afterEach(() => vi.unstubAllGlobals());

function setup() {
  const buttons = [];
  vi.stubGlobal('document', {
    createElement() {
      const listeners = {};
      const button = {
        dataset: {},
        style: {},
        hidden: true,
        setAttribute: vi.fn(),
        remove: vi.fn(),
        addEventListener: (name, callback) => {
          listeners[name] = callback;
        },
        fire: (name, event = {}) => listeners[name]?.(event),
      };
      buttons.push(button);
      return button;
    },
  });
  const camera = new THREE.PerspectiveCamera(55, 1.6, 0.1, 100);
  camera.position.set(0, 1, 6);
  camera.lookAt(0, 1, 0);
  camera.updateMatrixWorld();
  const root = new THREE.Group();
  const figure = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(1, 1.5, 0.1));
  const head = new THREE.Group();
  figure.add(body, head);
  root.add(figure);
  const activate = vi.fn();
  const controls = new FigureInteractions({ append: vi.fn() }, camera);
  controls.resize(960, 600);
  controls.create([['goat', head]], root, activate);
  controls.update(true);
  return { buttons, camera, controls, activate };
}

test('the whole figure is a named, empty control without a hint or tooltip', () => {
  const { buttons, controls } = setup();
  const [button] = buttons;
  expect(button.hidden).toBe(false);
  expect(parseFloat(button.style.height)).toBeGreaterThan(100);
  expect(button.setAttribute).toHaveBeenCalledWith('aria-label', 'Say hello to the goat');
  expect(button.title).toBeUndefined();
  expect(button.innerHTML).toBeUndefined();
  expect(button.dataset.figure).toBe('goat');
  controls.destroy();
  expect(button.remove).toHaveBeenCalledOnce();
});

test('a press starts one gesture; a passing pointer and keyboard activation use the same path', () => {
  const {
    buttons: [button],
    controls,
    activate,
  } = setup();
  // A pointer that only enters the figure must not start the gesture.
  button.fire('pointerenter', { pointerType: 'mouse' });
  for (let frame = 0; frame < 120; frame++) controls.update(true);
  expect(activate).not.toHaveBeenCalled();
  button.fire('click', { stopPropagation: vi.fn() });
  expect(activate).toHaveBeenCalledExactlyOnceWith('goat');
  button.fire('click', { stopPropagation: vi.fn() });
  expect(activate).toHaveBeenCalledTimes(2);
  controls.update(false);
  expect(button.hidden).toBe(true);
  button.fire('click', { stopPropagation: vi.fn() });
  expect(activate).toHaveBeenCalledTimes(2);
});

test('offscreen figures leave the tab order and a new camera position restores them', () => {
  const {
    buttons: [button],
    camera,
    controls,
  } = setup();
  camera.position.x = 40;
  camera.updateMatrixWorld();
  controls.update(true);
  expect(button.hidden).toBe(true);
  camera.position.x = 0;
  camera.updateMatrixWorld();
  controls.update(true);
  expect(button.hidden).toBe(false);
});

test('a still camera leaves every DOM style untouched', () => {
  const {
    buttons: [button],
    controls,
  } = setup();
  const write = vi.fn();
  button.style = new Proxy(button.style, {
    set: (target, key, value) => {
      write();
      target[key] = value;
      return true;
    },
  });
  controls.update(true);
  expect(write).not.toHaveBeenCalled();
  controls.resize(800, 600);
  controls.update(true);
  expect(write).toHaveBeenCalled();
});
