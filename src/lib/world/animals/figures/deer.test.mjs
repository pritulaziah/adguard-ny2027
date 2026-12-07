import { expect, test, vi } from 'vitest';
import { Deer } from './deer.ts';
import { Fox } from './fox.ts';
import { PaperAnimal } from '../paper-animal.ts';

test('the spring deer uses the same ground shadow colour as the nearby fox', () => {
  const shadow = vi.spyOn(PaperAnimal.prototype, 'shadow').mockImplementation(() => {});
  const node = new Proxy({}, { get: () => () => node });
  const context = { detail: () => node, animate: () => {} };
  try {
    Deer.create(context, 0);
    Fox.create(context, 0);
    expect(shadow.mock.calls[0][2]).toBe(shadow.mock.calls[1][2]);
  } finally {
    shadow.mockRestore();
  }
});
