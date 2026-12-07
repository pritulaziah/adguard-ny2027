import { expect, test } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

// The stage runtime measures the stage one time per change and pushes the size
// to the world. A second observer or a second source lets the drawing buffer
// and the figure controls take different boxes, so the controls drift from the
// figures.
const src = fileURLToPath(new URL('../../', import.meta.url));
const viewport = join(src, 'lib', 'world', 'year', 'stage-viewport.ts');

function sourcesIn(directory) {
  const files = [];
  for (const name of readdirSync(directory)) {
    const path = join(directory, name);
    if (statSync(path).isDirectory()) files.push(...sourcesIn(path));
    else if (name.endsWith('.ts') || name.endsWith('.svelte')) files.push(path);
  }
  return files;
}

function nameOf(file) {
  return relative(src, file).split('\\').join('/');
}

test('the stage viewport is the only observer', () => {
  const observers = sourcesIn(src).filter(file => readFileSync(file, 'utf8').includes('new ResizeObserver'));
  expect(observers.map(nameOf)).toEqual(['lib/world/year/stage-viewport.ts']);
});

test('no other module measures a box of its own', () => {
  const files = sourcesIn(join(src, 'lib', 'world')).filter(file => file !== viewport);
  for (const file of files) {
    const text = readFileSync(file, 'utf8');
    expect(text, nameOf(file)).not.toMatch(/clientWidth|clientHeight/);
  }
});
