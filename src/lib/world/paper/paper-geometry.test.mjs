import { expect, test } from 'vitest';
import { createUnitOvalGeometry, foldShading } from './paper-geometry.ts';

test('a shared template computes its fold mask once', () => {
  const geometry = createUnitOvalGeometry();
  const first = foldShading(geometry, '#ffffff', 1);
  const second = foldShading(geometry, '#ffffff', 1);

  expect(first.folded).not.toBeNull();
  expect(second.folded).toBe(first.folded);
  expect(second.base).toBe(first.base);
  expect(second.edge).toBe(first.edge);
});

test('a named colour is parsed once and shared', () => {
  const first = foldShading(createUnitOvalGeometry(), '#c9784f', undefined);
  const second = foldShading(createUnitOvalGeometry(), '#c9784f', undefined);

  expect(first.folded).toBeNull();
  expect(first.edge).toBe(first.base);
  expect(second.base).toBe(first.base);
});

test('a side colour is parsed once and shared', () => {
  const first = foldShading(createUnitOvalGeometry(), '#ffffff', 1, '#000000');
  const second = foldShading(createUnitOvalGeometry(), '#ffffff', 1, '#000000');

  expect(first.edge).not.toBe(first.base);
  expect(second.edge).toBe(first.edge);
});
