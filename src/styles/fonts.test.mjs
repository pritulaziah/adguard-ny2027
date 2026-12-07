import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, test } from 'vitest';

// One deleted file or one renamed weight leaves a face that never loads, and
// the page then falls back to the system font without a visible error.
const sheet = readFileSync(fileURLToPath(new URL('./fonts.css', import.meta.url)), 'utf8');
const publicDir = fileURLToPath(new URL('../../public/', import.meta.url));
const faces = [...sheet.matchAll(/@font-face \{([^}]*)\}/g)].map(match => match[1]);
const familyOf = face => face.match(/font-family:\s*'([^']+)'/)?.[1] ?? '';

test('every declared font face points to a bundled file', () => {
  expect(faces.length).toBeGreaterThan(0);
  for (const face of faces) {
    const file = face.match(/url\('\/fonts\/([^']+)'\)/)?.[1] ?? '';
    expect(file, `${familyOf(face)} has no bundled file`).not.toBe('');
    expect(existsSync(`${publicDir}fonts/${file}`), `${familyOf(face)} points at a missing ${file}`).toBe(true);
  }
});

test('the text face is Roboto and the hand face is Caveat', () => {
  const families = [...new Set(faces.map(familyOf))].sort();
  expect(families).toEqual(['Caveat', 'Roboto']);
  expect(sheet, 'one variable file carries every text weight').toMatch(/font-weight:\s*100 900;/);
  expect(sheet, 'the card copy keeps the hand').toMatch(/font-family:\s*'Caveat'/);
});
