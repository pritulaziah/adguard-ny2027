import { expect, test, vi } from 'vitest';
import * as THREE from 'three';
import { language, translations } from '../../content/i18n.ts';
import { SPARK_SPAN, SparkLayer, sparkPoint, sparkSpan } from './sparks.ts';

const HALF_VIEW_TAN = Math.tan(THREE.MathUtils.degToRad(55 / 2));
/** The depth of a figure from the camera that the world frames at rest. */
const FIGURE_DEPTH = 7.15;

const paper = () => new THREE.MeshBasicMaterial();

test('a spark sits on top of the anchor subtree, not on its origin', () => {
  const group = new THREE.Group();
  group.position.set(3, 1, 0);
  const head = new THREE.Mesh(new THREE.BoxGeometry(2, 0.5, 1), paper());
  head.position.y = 0.5;
  group.add(head);

  // Group y 1 + head y 0.5 + half the head height 0.25 + the lift 0.4.
  const point = sparkPoint(group, 0.4);

  expect(point.x).toBeCloseTo(3);
  expect(point.y).toBeCloseTo(2.15);
  expect(point.z).toBeCloseTo(0);
});

test('a mesh anchor and a group anchor of the same paper give the same point', () => {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(2, 0.5, 1), paper());
  mesh.position.set(1, 2, 0);
  const group = new THREE.Group();
  group.position.copy(mesh.position);
  group.add(new THREE.Mesh(new THREE.BoxGeometry(2, 0.5, 1), paper()));

  expect(sparkPoint(mesh, 0.2).y).toBeCloseTo(sparkPoint(group, 0.2).y);
  expect(sparkPoint(mesh, 0.2).x).toBeCloseTo(sparkPoint(group, 0.2).x);
});

test('a mark stays until its figure leaves the frame, whatever the shape', () => {
  // A 3:2 frame puts the edge a little past the old fixed band.
  expect(sparkSpan(FIGURE_DEPTH, HALF_VIEW_TAN, 1.5)).toBeGreaterThan(SPARK_SPAN);
  // A wide frame keeps the mark for longer.
  expect(sparkSpan(FIGURE_DEPTH, HALF_VIEW_TAN, 2.33)).toBeGreaterThan(sparkSpan(FIGURE_DEPTH, HALF_VIEW_TAN, 1.5));
  // A narrow frame never hides a mark closer than the floor.
  expect(sparkSpan(FIGURE_DEPTH, HALF_VIEW_TAN, 0.47)).toBe(SPARK_SPAN);
  // A mark right at the camera has no frame to leave.
  expect(sparkSpan(0, HALF_VIEW_TAN, 1.6)).toBe(SPARK_SPAN);
});

/** A button stand-in with the DOM surface that a CSS3D sprite touches. */
function stubDocument() {
  const writes = { labels: 0 };
  const elements = [];
  vi.stubGlobal('document', {
    createElement: () => {
      const element = {
        style: {},
        dataset: {},
        attributes: {},
        ownerDocument: { defaultView: { Element: class Element {} } },
        setAttribute(name, value) {
          this.attributes[name] = value;
          if (name === 'aria-label') writes.labels++;
        },
        addEventListener() {},
      };
      elements.push(element);
      return element;
    },
  });
  return { elements, writes };
}

test('a language switch rewrites the mark labels, and a still frame writes none', () => {
  language.set('en');
  const { elements, writes } = stubDocument();
  const camera = new THREE.PerspectiveCamera(55, 1.6, 0.1, 100);
  camera.updateMatrixWorld();
  const layer = new SparkLayer(new THREE.Scene(), camera);
  layer.resize(1440, 900);
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), paper());
  layer.create(new Map([['deer', mesh]]), () => {});
  const button = elements[0];

  expect(button.title).toBe(translations.en.interactions.deer.label);

  writes.labels = 0;
  language.set('ru');
  expect(button.title).toBe(translations.ru.interactions.deer.label);
  expect(button.attributes['aria-label']).toBe(translations.ru.interactions.deer.label);
  expect(writes.labels).toBe(1);

  // The frame loop compares visibility only, so a still frame never reads or
  // rewrites the rendered label.
  layer.update(0, false);
  layer.update(0, false);
  expect(writes.labels).toBe(1);

  layer.destroy();
  language.set('en');
  vi.unstubAllGlobals();
});

test('every mark shows the question glyph, a mascot mark too', () => {
  language.set('en');
  const { elements } = stubDocument();
  const camera = new THREE.PerspectiveCamera(55, 1.6, 0.1, 100);
  camera.updateMatrixWorld();
  const layer = new SparkLayer(new THREE.Scene(), camera);
  layer.resize(1440, 900);
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), paper());
  layer.create(
    new Map([
      ['deer', mesh],
      ['agnar', mesh],
    ]),
    () => {},
  );

  // A four-pointed star read as the Gemini logo, so no mark draws one, and a
  // figure fact and a promo code share one mark.
  for (const element of elements) {
    expect(element.innerHTML).toContain('M9.4 9.4');
    expect(element.innerHTML).toContain('stroke-width="1.5"');
    expect(element.innerHTML).not.toContain('✦');
    expect(element.innerHTML).not.toContain('<mask');
  }

  layer.destroy();
  language.set('en');
  vi.unstubAllGlobals();
});

test('a mark takes its lift from the anchor, not from a part list', () => {
  language.set('en');
  stubDocument();
  const camera = new THREE.PerspectiveCamera(55, 1.6, 0.1, 100);
  camera.updateMatrixWorld();
  const cssScene = new THREE.Scene();
  const layer = new SparkLayer(cssScene, camera);
  layer.resize(1440, 900);
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), paper());
  mesh.position.set(0, 0, -FIGURE_DEPTH);
  mesh.userData.sparkLift = 2;
  mesh.updateMatrixWorld();

  // The build stores the lift on the anchor, so the iterable of anchors is
  // enough for the frame layer.
  layer.create(new Map([['deer', mesh]]), () => {});

  const sprite = cssScene.children[0];
  expect(sprite.position.y).toBeCloseTo(sparkPoint(mesh, 2).y);
  layer.destroy();
  language.set('en');
  vi.unstubAllGlobals();
});
