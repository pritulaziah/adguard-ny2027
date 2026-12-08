import { expect, test } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { BootLoader } from './boot-loader.ts';
import { copy } from './lib/content/i18n.ts';

const page = readFileSync(fileURLToPath(new URL('../index.html', import.meta.url)), 'utf8');

test('index.html paints the loader before any script runs', () => {
  // The card, the bar, and the four season dots live in the document, so the
  // first frame shows content while the scene bundle downloads. The rule that
  // builds this card must not move back into the style bundle.
  expect(page, 'the loader card is missing from the document').toMatch(/<div id="boot" class="loading-state"/);
  expect(page).toMatch(/class="loading-fill"/);
  expect(page).toMatch(/@keyframes shield-pulse/);
  for (const name of ['winter', 'spring', 'summer', 'autumn']) {
    expect(page, `the ${name} dot is missing`).toContain(`loading-dot-${name}`);
  }
  // The copy of the document loader mirrors the content module.
  expect(page).toContain(`aria-label="${copy.loading}"`);
});

function makeLoader() {
  const writes = [];
  const fill = { style: {} };
  Object.defineProperty(fill.style, 'width', { set: value => writes.push(value) });
  const bar = {
    value: '',
    setAttribute(name, value) {
      if (name === 'aria-valuenow') bar.value = value;
    },
  };
  const dot = at => {
    const state = {
      dataset: { at },
      active: false,
      classList: {
        toggle: (_name, on) => {
          state.active = on;
        },
      },
    };
    return state;
  };
  const dots = [dot('0'), dot('0.25'), dot('0.6'), dot('0.85')];
  const root = {
    removed: false,
    querySelector: selector => (selector === '.loading-fill' ? fill : selector === '.loading-track' ? bar : null),
    querySelectorAll: () => dots,
    remove() {
      root.removed = true;
    },
  };
  return { root, bar, dots, writes };
}

test('the loader writes the bar only when the whole percent changes', () => {
  const { root, bar, dots, writes } = makeLoader();
  const loader = new BootLoader(root);

  loader.update(0.341);
  loader.update(0.344);
  expect(writes).toEqual(['34%']);
  expect(bar.value).toBe('34');
  // Two seasons are behind the build at a third of the work.
  expect(dots.map(dot => dot.active)).toEqual([true, true, false, false]);

  loader.update(0.35);
  expect(writes).toEqual(['34%', '35%']);
});

test('the loader counts every season dot once', () => {
  const { root, dots } = makeLoader();
  const loader = new BootLoader(root);
  loader.update(1);
  expect(dots.map(dot => dot.active)).toEqual([true, true, true, true]);
});

test('the loader leaves the screen in one command', () => {
  const { root } = makeLoader();
  new BootLoader(root).hide();
  expect(root.removed).toBe(true);
});
