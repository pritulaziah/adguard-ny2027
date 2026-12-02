import { expect, test } from 'vitest';
import { get } from 'svelte/store';
import { objectFact, objectFactCopy, objectNoteCopy } from './object-fact.ts';
import { figureFacts } from './figure-facts.ts';

test('each mascot gives the requested product code', () => {
  for (const [key, product, code] of [
    ['agnar', 'AdGuard', 'NY2026'],
    ['tengu', 'AdGuard VPN', 'NYVPN2026'],
    ['diana', 'AdGuard DNS', 'NYDNS2026'],
  ]) {
    const card = objectNoteCopy(key);
    expect(card.promo.code).toBe(code);
    expect(card.text).toContain(product);
    expect(card.promo.copy.length).toBeGreaterThan(0);
    expect(card.promo.error.length).toBeGreaterThan(0);
  }
});

test('a moved card does not rebuild its copy', () => {
  objectFact.set({ key: 'tengu', x: 200, y: 400, width: 400, height: 800 });
  try {
    let updates = 0;
    let latest = null;
    const unsubscribe = objectFactCopy.subscribe(value => {
      updates++;
      latest = value;
    });
    objectFact.set({ key: 'tengu', x: 240, y: 430, width: 400, height: 800 });
    expect(updates, 'a position update does not rebuild the copy').toBe(1);
    expect(latest.promo.code).toBe('NYVPN2026');
    unsubscribe();
  } finally {
    objectFact.set(null);
  }
});

test('animal notes keep their facts without a promo button', () => {
  for (const [key, fact] of Object.entries(figureFacts)) {
    const card = objectNoteCopy(key);
    expect(card.promo).toBeNull();
    expect(card.text).toBe(fact);
  }
});

test('a closed card has no copy', () => {
  objectFact.set(null);
  expect(get(objectFactCopy)).toBeNull();
});
