import { expect, test } from 'vitest';
import { deepDives } from './story-deep-dive.ts';
import { figureFacts } from './figure-facts.ts';
import { storyProducts } from './story-modal.ts';

const storyIds = [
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
const interactionKeys = [
  'deer',
  'penguin',
  'snowman',
  'fox',
  'hedgehog',
  'bird',
  'frog',
  'sheep',
  'stork',
  'bear',
  'rooster',
  'cow',
  'beehive',
  'bunny',
  'squirrel',
  'cat',
  'mouse',
  'wolf',
  'owl',
];

test('every story has a deep dive', () => {
  expect(Object.keys(deepDives).sort()).toEqual([...storyIds].sort());
  for (const id of storyIds) {
    const story = deepDives[id];
    expect(story, `${id} exists`).toBeTruthy();
    expect(story.lead.length, `${id} lead`).toBeGreaterThan(20);
    expect(story.afterword.length, `${id} afterword`).toBeGreaterThan(10);
    for (const field of ['from', 'fromLabel', 'to', 'toLabel']) {
      expect(story.timeline[field].length, `${id} timeline ${field}`).toBeGreaterThan(0);
    }
    expect(story.passages.length, `${id} has passages`).toBeGreaterThanOrEqual(2);
    for (const passage of story.passages) {
      expect(passage.heading.length, `${id} passage heading`).toBeGreaterThan(0);
      expect(passage.body.length, `${id} passage body`).toBeGreaterThan(30);
    }
  }
});

test('only the home story shows screenshots', () => {
  for (const id of storyIds) {
    const shots = deepDives[id].shots;
    if (id !== 'home') {
      expect(shots, `${id} has no screenshots`).toBeUndefined();
      continue;
    }
    expect(shots?.length, 'home has two screenshots').toBe(2);
    for (const shot of shots ?? []) {
      expect(shot.image.includes('blog/home/'), 'home screenshots come from the home folder').toBe(true);
      expect(shot.label.length > 0 && shot.title.length > 0 && shot.alt.length > 0, 'home screenshot copy').toBe(true);
    }
  }
});

test('every product has a name', () => {
  expect(Object.keys(storyProducts).sort()).toEqual([...storyIds].sort());
  for (const id of storyIds) {
    expect(storyProducts[id].length, `${id} product`).toBeGreaterThan(0);
  }
});

test('every figure carries its own fact', () => {
  expect(Object.keys(figureFacts).sort()).toEqual([...interactionKeys].sort());
  for (const key of interactionKeys) {
    const fact = figureFacts[key];
    expect(typeof fact, `${key} is a string`).toBe('string');
    expect(fact.length, `${key} is a sentence`).toBeGreaterThan(20);
  }
});

test('facts at one stop differ from each other', () => {
  const stops = [
    ['deer'],
    ['penguin', 'snowman'],
    ['fox', 'hedgehog'],
    ['bird', 'frog'],
    ['sheep', 'stork'],
    ['bear', 'rooster'],
    ['cow', 'beehive'],
    ['bunny', 'squirrel'],
    ['cat', 'mouse'],
    ['owl', 'wolf'],
  ];
  for (const stop of stops) {
    const texts = stop.map(key => figureFacts[key]);
    expect(new Set(texts).size, `${stop.join(', ')} facts differ`).toBe(texts.length);
  }
});
