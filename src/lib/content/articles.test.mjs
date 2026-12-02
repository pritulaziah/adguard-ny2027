import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from 'vitest';
import { articles } from './articles.ts';
import { copy } from './i18n.ts';

const routeOrder = ['ios-pqc', 'quest', 'extension', 'windows', 'mini-android', 'home'];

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
  expect(articles.length).toBe(6);
  expect(articles.map(article => article.id)).toEqual(routeOrder);
});

test('release links use the english blog prefix', () => {
  for (const article of articles) {
    expect(article.link.startsWith('https://adguard.com/en/blog/'), `${article.id} EN link`).toBe(true);
    expect(article.link.includes('/ru/blog/'), `${article.id} EN link keeps no RU prefix`).toBe(false);
  }
});

test('release links follow the blog address of the story', () => {
  for (let index = 0; index < routeOrder.length; index++) {
    const id = routeOrder[index];
    const link = new URL(articles[index].link);
    expect(link.host, `${id} host`).toBe('adguard.com');
    const parts = link.pathname.split('/');
    expect(parts.slice(0, 3), `${id} path`).toEqual(['', 'en', 'blog']);
    if (id === 'home') {
      expect(parts[3], 'Home post address').toBe('adguard-home-v-1-0.html');
    } else {
      expect(parts[3].endsWith('.html'), `${id} post address`).toBe(true);
    }
  }
});

test('the welcome copy counts six stories', () => {
  expect(copy.welcomeSummary.includes('Six stories')).toBe(true);
});
