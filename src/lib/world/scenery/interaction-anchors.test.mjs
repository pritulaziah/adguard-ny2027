import { expect, test } from 'vitest';
import * as THREE from 'three';
import { InteractionAnchors } from './interaction-anchors.ts';

test('the first anchor of a key wins and the map iterates its pairs', () => {
  const anchors = new InteractionAnchors();
  const first = new THREE.Object3D();
  const later = new THREE.Object3D();

  anchors.add('deer', first);
  anchors.add('deer', later);

  expect(anchors.size).toBe(1);
  expect(anchors.get('deer')).toBe(first);
  expect(first.name).toBe('deer');
  expect(later.name).toBe('');
  expect([...anchors]).toEqual([['deer', first]]);
  expect([...anchors.keys()]).toEqual(['deer']);
});
