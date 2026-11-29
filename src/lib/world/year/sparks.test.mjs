import { expect, test } from 'vitest';
import * as THREE from 'three';
import { sparkPoint } from './sparks.ts';

const paper = () => new THREE.MeshBasicMaterial();

test('a spark sits on top of the anchor subtree, not on its origin', () => {
  const group = new THREE.Group();
  group.position.set(3, 1, 0);
  const head = new THREE.Mesh(new THREE.BoxGeometry(2, 0.5, 1), paper());
  head.position.y = 0.5;
  group.add(head);

  // Group y 1 + head y 0.5 + half the head height 0.25 + the lift 0.4.
  const point = sparkPoint(group, 0.4);

  expect(point.x).toBeCloseTo(3);
  expect(point.y).toBeCloseTo(2.15);
  expect(point.z).toBeCloseTo(0);
});

test('a mesh anchor and a group anchor of the same paper give the same point', () => {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(2, 0.5, 1), paper());
  mesh.position.set(1, 2, 0);
  const group = new THREE.Group();
  group.position.copy(mesh.position);
  group.add(new THREE.Mesh(new THREE.BoxGeometry(2, 0.5, 1), paper()));

  expect(sparkPoint(mesh, 0.2).y).toBeCloseTo(sparkPoint(group, 0.2).y);
  expect(sparkPoint(mesh, 0.2).x).toBeCloseTo(sparkPoint(group, 0.2).x);
});
