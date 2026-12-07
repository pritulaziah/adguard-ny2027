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

test('story text and controls keep a readable minimum in the base rules', () => {
  for (const [selector, minimum] of [
    ['wall-summary', '18px'],
    ['wall-note', '16px'],
  ]) {
    const rule = sheet.match(new RegExp(`\\.${selector} \\{([^}]*)\\}`))?.[1] ?? '';
    expect(declaration(rule, 'font-size'), selector).toContain(`clamp(${minimum},`);
  }
  const button = sheet.match(/\.story-open \{([^}]*)\}/)?.[1] ?? '';
  expect(declaration(button, 'min-height')).toBe('44px');
  expect(sheet).toMatch(/@media \(max-height: 600px\) and \(min-aspect-ratio: 1\/1\)/);
});

const modal = readFileSync(fileURLToPath(new URL('./lib/ui/StoryModal.svelte', import.meta.url)), 'utf8');

test('the interface uses the Roboto stack and the titles keep the hand', () => {
  const root = sheet.match(/:root \{([^}]*)\}/)?.[1] ?? '';
  expect(declaration(root, 'font-family')).toBe('var(--font-text)');
  const stack = declaration(root, '--font-text');
  expect(stack, 'the text face is Roboto').toMatch(/^Roboto,\s*-apple-system/);
  expect(stack).toContain('BlinkMacSystemFont');
  expect(stack).toContain("'Segoe UI'");
  expect(stack).toContain('sans-serif');
  expect(declaration(root, '--font-hand')).toContain('Caveat');
  expect(declaration(modal.match(/\.story-modal \{([^}]*)\}/)?.[1] ?? '', 'font-family')).toBe('var(--font-text)');
  for (const text of [sheet, modal]) {
    expect(text, 'the removed text faces must not come back').not.toMatch(/Golos|Unbounded/);
  }

  // The hand face marks the two big headings only. Lead, note, button, link,
  // timeline label, and figure caption read in the text face.
  const base = selector => sheet.match(new RegExp(`${selector.replace(/\./g, '\\.')} \\{([^}]*)\\}`))?.[1] ?? '';
  const block = (source, selector) =>
    source.match(new RegExp(`${selector.replace(/\./g, '\\.')} \\{([^}]*)\\}`))?.[1] ?? '';
  expect(declaration(block(sheet, '.wall-story h1'), 'font-family')).toBe('var(--font-hand)');
  expect(declaration(block(modal, 'h2'), 'font-family')).toBe('var(--font-hand)');
  for (const selector of ['.wall-summary', '.wall-note', '.story-open', '.wall-story a']) {
    expect(declaration(base(selector), 'font-family'), selector).toBe('var(--font-text)');
  }
  for (const selector of ['.story-timeline strong', 'figcaption h3']) {
    expect(declaration(block(modal, selector), 'font-family'), selector).toBe('var(--font-text)');
  }
});

// The small-screen dialog takes the whole frame and caps a screenshot by the
// frame height. A floating card and a full-width picture pushed the reading
// under the fold on a short phone.
const smallModal = modal.match(/@media \(max-width: 650px\), \(max-height: 480px\) \{([\s\S]*?)\n  \}/)?.[1] ?? '';

test('a small phone gives the story dialog the whole screen', () => {
  expect(smallModal, 'the small-screen dialog rule is missing').not.toBe('');
  const dialog = smallModal.match(/\.story-modal \{([^}]*)\}/)?.[1] ?? '';
  expect(declaration(dialog, 'inset')).toBe('0');
  expect(declaration(dialog, 'width')).toBe('100%');
  expect(declaration(dialog, 'height')).toContain('100dvh');
  expect(declaration(dialog, 'max-height')).toBe('none');
  expect(declaration(dialog, 'margin')).toBe('0');
  expect(declaration(dialog, 'border-radius')).toBe('0');

  const scroll = smallModal.match(/\.story-scroll \{([^}]*)\}/)?.[1] ?? '';
  expect(declaration(scroll, 'flex'), 'the scroll area takes the space under the toolbar').toContain('1 1 auto');
  expect(declaration(scroll, 'max-height')).toBe('none');
});

test('a screenshot stays compact on a small phone', () => {
  const image = smallModal.match(/\.screenshot-mount img \{([^}]*)\}/)?.[1] ?? '';
  expect(declaration(image, 'max-height'), 'a screenshot is capped by the frame height').toMatch(/dvh$/);
  expect(declaration(image, 'max-width')).toBe('100%');
});

test('the interface draws no gift shortcut', () => {
  // The only way to the finale is the route itself: the gift button that
  // skipped there was removed, and its styles must not come back.
  expect(sheet).not.toMatch(/gift-shortcut/);
  expect(sheet).not.toMatch(/gift-bob/);
});

test('a phone holds the story copy at the top and centred', () => {
  const card = sheet.match(/\.wall-copy\.is-phone,[\s\S]*?\{([^}]*)\}/)?.[1] ?? '';
  expect(card, 'the phone card rule is missing').not.toBe('');
  expect(declaration(card, 'top'), 'the phone copy sits at the top').not.toBe('');
  expect(declaration(card, 'bottom')).toBe('auto');

  const story = sheet.match(/\.wall-copy\.is-phone \.wall-story \{([^}]*)\}/)?.[1] ?? '';
  expect(declaration(story, 'text-align'), 'the phone copy is centred').toBe('center');
});

test('a rotated phone holds the story copy in one column above the diorama', () => {
  const landscape =
    sheet.match(/@media \(max-height: 600px\) and \(min-aspect-ratio: 1\/1\) \{([\s\S]*?)\n\}/)?.[1] ?? '';
  const card = landscape.match(/\.wall-copy,\s*\.wall-copy\.is-finale \{([^}]*)\}/)?.[1] ?? '';
  expect(card, 'the landscape card rule is missing').not.toBe('');
  expect(declaration(card, 'top'), 'the card rests on the diorama line').toBe('auto');
  expect(declaration(card, 'bottom'), 'the card rests on the diorama line').toMatch(/vh$/);
  expect(declaration(card, 'left'), 'the card is centred').toBe('50%');
  expect(declaration(card, 'transform')).toBe('translateX(-50%)');
  expect(declaration(card, 'width'), 'the card stays inside the frame').toContain('100vw');
  expect(declaration(card, 'font-size'), 'the card type follows the frame height').toContain('vh');

  const story = landscape.match(/\.wall-copy \.wall-story,[\s\S]*?\{([^}]*)\}/)?.[1] ?? '';
  expect(declaration(story, 'display'), 'the copy is one column').toBe('block');
  expect(landscape, 'the copy is not split into columns').not.toContain('grid-template-columns');

  const title = landscape.match(/\.wall-copy \.wall-story h1 \{([^}]*)\}/)?.[1] ?? '';
  expect(declaration(title, 'white-space'), 'the title holds one line').toBe('normal');
});
