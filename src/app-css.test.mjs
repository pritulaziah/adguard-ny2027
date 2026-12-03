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

test('figure marks keep an opaque background and a contrasting glyph in every state', () => {
  const base = sheet.match(/\.object-spark \{([^}]*)\}/)?.[1] ?? '';
  const active = sheet.match(/\.object-spark:focus-visible \{([^}]*)\}/)?.[1] ?? '';

  function color(value) {
    expect(value).toMatch(/^#[\da-f]{6}([\da-f]{2})?$/i);
    const channels = [1, 3, 5].map(offset => {
      const channel = parseInt(value.slice(offset, offset + 2), 16) / 255;
      return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    });
    return {
      alpha: value.length === 9 ? parseInt(value.slice(7), 16) / 255 : 1,
      luminance: channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722,
    };
  }

  for (const state of [base, active]) {
    const background = color(declaration(state, 'background') || declaration(base, 'background'));
    const glyph = color(declaration(state, 'color') || declaration(base, 'color'));
    // A transparent badge inherited the light scenery and hid its pale glyph.
    expect(background.alpha).toBe(1);
    expect(glyph.alpha).toBe(1);
    const lighter = Math.max(background.luminance, glyph.luminance);
    const darker = Math.min(background.luminance, glyph.luminance);
    expect((lighter + 0.05) / (darker + 0.05)).toBeGreaterThanOrEqual(4.5);
  }
});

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
  expect(sheet).toMatch(/@media \(max-height: 600px\) and \(min-aspect-ratio: 1\/1\)/);
});

test('the interface draws no gift shortcut', () => {
  // The only way to the finale is the route itself: the gift button that
  // skipped there was removed, and its styles must not come back.
  expect(sheet).not.toMatch(/gift-shortcut/);
  expect(sheet).not.toMatch(/gift-bob/);
});

test('the landscape story keeps equal margins inside the safe areas', () => {
  const landscape =
    sheet.match(/@media \(max-height: 600px\) and \(min-aspect-ratio: 1\/1\) \{([\s\S]*?)\n\}/)?.[1] ?? '';
  const card = landscape.match(/\.wall-copy,\s*\.wall-copy\.is-finale \{([^}]*)\}/)?.[1] ?? '';
  expect(declaration(card, 'left')).toContain('safe-area-inset-left');
  expect(declaration(card, 'right')).toBe(declaration(card, 'left').replace('left', 'right'));
  expect(declaration(card, 'right')).toContain('safe-area-inset-right');
});
