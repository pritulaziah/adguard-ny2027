import { expect, test } from 'vitest';
import { Discoveries } from './discoveries.ts';

test('every figure counts once, however often it is opened', () => {
  const discoveries = new Discoveries();

  expect(discoveries.add('cow')).toBe(1);
  expect(discoveries.add('cow')).toBe(1);
  expect(discoveries.add('fox')).toBe(2);
  expect(discoveries.add('fox')).toBe(2);
});
