import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from 'vitest';
import { articles } from './articles.ts';
import { copy } from './i18n.ts';

const routeOrder = [
  'trusttunnel',
  'quest',
  'extension',
  'android-tv',
  'accessibility',
  'windows',
  'mini-android',
  'abds',
  'home',
];

test('every story carries a unique complete record', () => {
  expect(new Set(articles.map(article => article.id)).size).toBe(articles.length);
  for (const article of articles) {
    for (const field of [
      'id',
      'station',
      'title',
      'summary',
      'stat',
      'statLabel',
      'hiddenFact',
      'image',
      'imageAlt',
      'color',
    ]) {
      expect(typeof article[field], `${article.id}.${field} is a string`).toBe('string');
      expect(article[field].length, `${article.id}.${field} is not empty`).toBeGreaterThan(0);
    }
    expect(article.facts.length, `${article.id} has two facts`).toBe(2);
    for (const fact of article.facts) {
      expect(typeof fact, `${article.id} fact is a string`).toBe('string');
      expect(fact.length, `${article.id} fact is not empty`).toBeGreaterThan(0);
    }
  }
});

test('every story cover exists in public', () => {
  const publicDir = fileURLToPath(new URL('../../../public/', import.meta.url));
  for (const article of articles) {
    const file = article.image.replace(/^\.?\//, '');
    expect(existsSync(join(publicDir, file)), `${article.id} cover`).toBe(true);
  }
});

test('the home story is the last story on the route', () => {
  const index = articles.findIndex(article => article.id === 'home');
  expect(index).toBe(routeOrder.length - 1);
});

test('the home article is found by id', () => {
  const home = articles.find(article => article.id === 'home');
  expect(home?.link).toBe('https://adguard.com/en/blog/adguard-home-v-1-0.html');
});

test('every story is on the route', () => {
  expect(articles.length).toBe(9);
  expect(articles.map(article => article.id)).toEqual(routeOrder);
});

test('release links use the english blog prefix', () => {
  for (const article of articles) {
    expect(/^https:\/\/(adguard|adguard-vpn)\.com\/en\/blog\//.test(article.link), `${article.id} EN link`).toBe(true);
    expect(article.link.includes('/ru/blog/'), `${article.id} EN link keeps no RU prefix`).toBe(false);
  }
});

test('release links follow the blog address of the story', () => {
  for (const article of articles) {
    const link = new URL(article.link);
    expect(['adguard.com', 'adguard-vpn.com'], `${article.id} host`).toContain(link.host);
    const parts = link.pathname.split('/');
    expect(parts.slice(0, 3), `${article.id} path`).toEqual(['', 'en', 'blog']);
    expect(parts[3].endsWith('.html'), `${article.id} post address`).toBe(true);
  }
});

test('the welcome copy counts nine stories', () => {
  expect(copy.welcomeSummary.includes('Nine stories')).toBe(true);
});
