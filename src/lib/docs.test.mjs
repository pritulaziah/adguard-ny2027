import { expect, test } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// An agent reads this guide at the start of every task. A new rule must replace
// a rule, not extend the list, so the guide stays short enough to scan in one
// pass. Raise the limit only after a rule was deleted to make room.
const LIMIT = 520;
const guide = fileURLToPath(new URL('../../AGENTS.md', import.meta.url));

test('the agent guide stays within the rule budget', () => {
  const text = readFileSync(guide, 'utf8');
  expect(text.trimEnd().split('\n').length).toBeLessThanOrEqual(LIMIT);
});
