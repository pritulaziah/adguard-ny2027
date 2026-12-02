import { expect, test } from 'vitest';
import * as THREE from 'three';
import { PaperAssets } from '../paper/paper-assets.ts';
import { PaperDetail } from '../paper/paper-detail.ts';
import { PaperAnimal } from './paper-animal.ts';

/** A figure with a field, so the test states the field-initializer rule. */
class FieldedFigure extends PaperAnimal {
  tint = '#123456';
  paints = 0;

  constructor(ctx, x) {
    super(ctx, 'paper-fielded', x, -1, 1);
  }

  static create(ctx, x) {
    return new FieldedFigure(ctx, x).init();
  }

  /** Calls `init` twice, so the test can prove the paint guard. */
  static createTwice(ctx, x) {
    const figure = new FieldedFigure(ctx, x);
    figure.init();
    return figure.init();
  }

  paint() {
    this.paints++;
    this.canvas.rect(0.2, 0.2, this.tint);
  }
}

function context() {
  const root = new THREE.Group();
  const assets = new PaperAssets();
  const details = [];
  return {
    details,
    ctx: {
      detail: (name, at) => {
        const detail = new PaperDetail(assets, root, name, at.x, at.y ?? 0.34, at.z ?? -1.1, at.scale ?? 1);
        details.push(detail);
        return detail;
      },
      animate: () => {},
    },
  };
}

test('a subclass field is ready when paint runs', () => {
  const { ctx, details } = context();

  const figure = FieldedFigure.create(ctx, 0);

  expect(details).toHaveLength(1);
  expect(figure.paints).toBe(1);
  const geometry = figure.detail.buildGeometry();
  try {
    const color = new THREE.Color().fromBufferAttribute(geometry.getAttribute('color'), 0).getHexString();
    expect(color).toBe('123456');
  } finally {
    geometry.dispose();
  }
});

test('a second init paints no paper again', () => {
  const { ctx } = context();

  const figure = FieldedFigure.createTwice(ctx, 0);

  expect(figure.paints).toBe(1);
});
