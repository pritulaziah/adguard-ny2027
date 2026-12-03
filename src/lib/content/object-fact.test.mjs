import { expect, test } from 'vitest';
import { get } from 'svelte/store';
import { objectFact, objectFactCopy, objectNoteCopy } from './object-fact.ts';
import { figureFacts } from './figure-facts.ts';

test('a moved card does not rebuild its copy', () => {
  objectFact.set({ key: 'fox', x: 200, y: 400, width: 400, height: 800 });
  try {
    let updates = 0;
    let latest = null;
    const unsubscribe = objectFactCopy.subscribe(value => {
      updates++;
      latest = value;
    });
    objectFact.set({ key: 'fox', x: 240, y: 430, width: 400, height: 800 });
    expect(updates, 'a position update does not rebuild the copy').toBe(1);
    expect(latest.text).toBe(figureFacts.fox);
    unsubscribe();
  } finally {
    objectFact.set(null);
  }
});

test('every figure note carries its own fact and close label', () => {
  for (const [key, fact] of Object.entries(figureFacts)) {
    const card = objectNoteCopy(key);
    expect(card.text).toBe(fact);
    expect(card.title.length).toBeGreaterThan(0);
    expect(card.close.length).toBeGreaterThan(0);
    expect('promo' in card, 'no figure note carries a promo block').toBe(false);
  }
});

test('a closed card has no copy', () => {
  objectFact.set(null);
  expect(get(objectFactCopy)).toBeNull();
});
