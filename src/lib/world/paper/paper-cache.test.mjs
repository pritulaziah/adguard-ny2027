import { expect, test, vi } from 'vitest';
import { PaperAssets } from './paper-assets.ts';
import { retroCarWheel } from '../vehicles/wheels.ts';

test('one owner disposes every paper shape template', () => {
  const assets = new PaperAssets();
  const geometry = assets.rect(1, 1, 0.02);
  expect(assets.templateCount).toBeGreaterThan(0);

  assets.dispose();

  expect(assets.templateCount).toBe(0);
  geometry.dispose();
});

test('paper shape templates do not depend on the size', () => {
  const assets = new PaperAssets();
  const first = assets.oval(1, 2, 0.02);
  const second = assets.oval(5, 7, 0.02);

  expect(assets.templateCount).toBe(1);

  first.dispose();
  second.dispose();
  assets.dispose();
});

test('dispose releases the shared sheet and gives a remount fresh materials', () => {
  const assets = new PaperAssets();
  const sheet = assets.sheet();
  const transparent = assets.transparentSheet();
  const sheetDispose = vi.spyOn(sheet, 'dispose');
  const transparentDispose = vi.spyOn(transparent, 'dispose');

  assets.dispose();

  expect(sheetDispose).toHaveBeenCalledTimes(1);
  expect(transparentDispose).toHaveBeenCalledTimes(1);
  expect(assets.sheet()).not.toBe(sheet);
  expect(assets.transparentSheet()).not.toBe(transparent);
});

test('wheel templates are disposed and cleared with the same owner', () => {
  const assets = new PaperAssets();
  retroCarWheel(assets, 0.2);
  expect(assets.templateCount).toBeGreaterThan(0);

  assets.dispose();

  expect(assets.templateCount).toBe(0);
});

test('two worlds hold separate paper resources', () => {
  const first = new PaperAssets();
  const second = new PaperAssets();

  expect(second.sheet()).not.toBe(first.sheet());

  const wheel = retroCarWheel(first, 0.2);
  expect(first.owns(wheel.geometry)).toBe(true);
  expect(second.owns(wheel.geometry)).toBe(false);

  first.dispose();
  second.dispose();
  expect(first.owns(wheel.geometry)).toBe(false);
});
