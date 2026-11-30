import { expect, test } from 'vitest';
import * as THREE from 'three';
import { owlHead } from './owl-motion.ts';

test('the owl tilts to both sides in the paper plane and rests between gestures', () => {
  const mesh = new THREE.Group();
  mesh.rotation.set(0.1, 0.2, 0.3);
  const part = {
    mesh,
    position: mesh.position.clone(),
    rotation: mesh.rotation.clone(),
    scale: mesh.scale.clone(),
    phase: 0,
    startedAt: 0,
  };
  const frame = { time: 0.67, delta: 1 / 60, distance: 0, reduced: false };
  owlHead(part, frame);
  expect(mesh.rotation.z).toBeGreaterThan(part.rotation.z + 0.2);
  frame.time = 2.05;
  owlHead(part, frame);
  expect(mesh.rotation.z).toBeLessThan(part.rotation.z - 0.15);
  expect(mesh.rotation.x).toBe(part.rotation.x);
  expect(mesh.rotation.y).toBe(part.rotation.y);
  expect(mesh.position.toArray()).toEqual(part.position.toArray());
  for (frame.time = 3; frame.time <= 8; frame.time++) {
    owlHead(part, frame);
    expect(mesh.rotation.z).toBe(part.rotation.z);
  }
  frame.time = 0.67;
  owlHead(part, frame);
  frame.reduced = true;
  owlHead(part, frame);
  expect(mesh.rotation.toArray()).toEqual(part.rotation.toArray());
});
