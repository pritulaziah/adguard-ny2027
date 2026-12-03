import { expect, test } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// The phone story card is one proportional type block, so its pixel height
// follows its font size. A size taken from the width alone made the card taller
// than a landscape phone, and the title left the frame. Take the type from the
// smaller side of the screen, and cap the measure to the screen width.
const sheet = readFileSync(fileURLToPath(new URL('./app.css', import.meta.url)), 'utf8');
const phone = sheet.match(/@media \(max-width: 900px\) \{([\s\S]*?)\n\}/)?.[1] ?? '';

function declaration(block, property) {
  return block.match(new RegExp(`(?:^|[\\s;{])${property}:\\s*([^;]+);`))?.[1] ?? '';
}

test('the phone story card takes its type from the smaller side of the screen', () => {
  const rule = phone.match(/\.wall-copy \{([^}]*)\}/)?.[1] ?? '';
  expect(rule, 'the phone card rule is missing').not.toBe('');

  const fontSize = declaration(rule, 'font-size');
  expect(fontSize, 'the phone card type must not follow the width alone').toContain('min(');
  expect(fontSize).toContain('vw');
  expect(fontSize).toContain('vh');

  const width = declaration(rule, 'width');
  expect(width, 'the phone card must keep its measure inside the screen').toContain('vw');
});

test('story text and controls keep a readable minimum on short screens', () => {
  for (const [selector, minimum] of [
    ['wall-summary', '18px'],
    ['wall-note', '16px'],
    ['wall-eyebrow', '10px'],
  ]) {
    const rule = sheet.match(new RegExp(`\\.${selector} \\{([^}]*)\\}`))?.[1] ?? '';
    expect(declaration(rule, 'font-size'), selector).toContain(`clamp(${minimum},`);
  }
  const button = sheet.match(/\.story-open \{([^}]*)\}/)?.[1] ?? '';
  expect(declaration(button, 'min-height')).toBe('44px');
  const gift = sheet.match(/\.gift-shortcut \{([^}]*)\}/)?.[1] ?? '';
  expect(declaration(gift, 'width')).toContain('clamp(');
  expect(declaration(gift, 'width')).toContain('vmin');
  expect(declaration(gift, 'aspect-ratio')).toBe('68 / 74');
  expect(declaration(gift, 'right')).toContain('safe-area-inset-right');
  expect(declaration(gift, 'bottom')).toContain('safe-area-inset-bottom');
  expect(sheet).toMatch(/@media \(max-height: 600px\) and \(min-aspect-ratio: 1\/1\)/);
});

test('the landscape story keeps equal margins inside the safe areas', () => {
  const landscape =
    sheet.match(/@media \(max-height: 600px\) and \(min-aspect-ratio: 1\/1\) \{([\s\S]*?)\n\}/)?.[1] ?? '';
  const card = landscape.match(/\.wall-copy,\s*\.wall-copy\.is-finale \{([^}]*)\}/)?.[1] ?? '';
  expect(declaration(card, 'left')).toContain('safe-area-inset-left');
  expect(declaration(card, 'right')).toBe(declaration(card, 'left').replace('left', 'right'));
  expect(declaration(card, 'right')).toContain('safe-area-inset-right');
});
