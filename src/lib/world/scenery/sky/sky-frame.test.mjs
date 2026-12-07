import { expect, test } from 'vitest';
import * as THREE from 'three';
import { PHONE_BIRD_LIFT, PHONE_SKY_DROP, SkyFrame } from './sky-frame.ts';
import { buildDistantBirds } from '../birds/distant-birds-fixture.mjs';

test('a phone drops the sky and lifts the flock', () => {
  const decor = new THREE.Group();
  const { flight } = buildDistantBirds();
  const frame = new SkyFrame(decor, flight);

  frame.setPhone(false);
  expect(decor.position.y, 'a landscape frame and a tablet keep the sky at rest').toBe(0);
  expect(flight.skyLift, 'a landscape frame and a tablet keep the flock at rest').toBe(0);

  frame.setPhone(true);
  expect(decor.position.y, 'the sky drops into the free band').toBe(PHONE_SKY_DROP);
  expect(flight.skyLift, 'the flock rises above the low sun').toBe(PHONE_BIRD_LIFT);

  // A rotation back restores the landscape picture exactly.
  frame.setPhone(false);
  expect(decor.position.y).toBe(0);
  expect(flight.skyLift).toBe(0);
});

test('the lift moves every bird up by the same distance', () => {
  const { flight } = buildDistantBirds();
  const before = flight.members.map(member => flight.samplePose(member, 1, 0, 1, false).y);
  flight.setSkyLift(PHONE_BIRD_LIFT);
  const after = flight.members.map(member => flight.samplePose(member, 1, 0, 1, false).y);
  for (const [index, y] of after.entries()) expect(y - before[index]).toBeCloseTo(PHONE_BIRD_LIFT, 6);
});

test('the phone numbers keep the sky inside the frame', () => {
  expect(PHONE_BIRD_LIFT, 'the flock rises').toBeGreaterThan(0);
  expect(PHONE_BIRD_LIFT, 'the flock stays under the copy').toBeLessThan(3);
  expect(PHONE_SKY_DROP, 'the sky descends').toBeLessThan(0);
});
