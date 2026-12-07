import { expect, test } from 'vitest';
import * as THREE from 'three';
import { Snail } from './snail.ts';
import { PaperAssets } from '../../paper/paper-assets.ts';
import { PaperDetail } from '../../paper/paper-detail.ts';
import { snailCrawl } from '../motions/snail-motion.ts';
import { ROUTE_LAYOUT } from '../../scenery/route-layout.ts';
import { ROAD_Z, stopX } from '../../route/route.ts';
import { seasonAt } from '../../route/seasons.ts';
import { SNAIL_BODY, SNAIL_SHELL, SNAIL_SHELL_OCHRE, SNAIL_SHELL_CHESTNUT } from '../../paper/paper-colors.ts';

test('three differently coloured small snails stay in autumn and use one mesh each without controls', () => {
  const placements = ROUTE_LAYOUT.filter(item => item.variant === 'snail');
  expect(placements.map(item => item.stop)).toEqual([7, 8, 9]);
  expect(new Set(placements.map(item => item.shell)).size).toBe(3);
  const shellColors = [SNAIL_SHELL, SNAIL_SHELL_OCHRE, SNAIL_SHELL_CHESTNUT];
  for (const paper of [SNAIL_BODY, ...shellColors]) {
    const color = new THREE.Color(paper);
    expect(color.r, 'warm autumn paper has no green cast').toBeGreaterThan(color.g);
    expect(color.g).toBeGreaterThan(color.b);
  }
  const root = new THREE.Group();
  const assets = new PaperAssets();
  const parts = [];
  try {
    for (const [index, spec] of placements.entries()) {
      expect(spec.z).toBeGreaterThan(ROAD_Z + 1);
      for (const edge of [-0.45, 0.45]) {
        expect(seasonAt(stopX(spec.stop) + spec.offset + edge), 'the shell and crawl stay in autumn').toBe('autumn');
      }
      const detail = Snail.create(
        {
          detail: (name, at) => new PaperDetail(assets, root, name, at.x, 0, at.z, at.scale ?? 1),
          animate: (mesh, apply, key) => parts.push({ mesh, apply, key }),
        },
        { x: stopX(spec.stop) + spec.offset, z: spec.z, scale: spec.scale, shell: spec.shell },
      ).detail;
      detail.build();
      const size = new THREE.Box3().setFromObject(detail.group).getSize(new THREE.Vector3());
      expect(size.x).toBeLessThan(0.55);
      expect(size.y).toBeLessThan(0.3);
      let meshes = 0;
      detail.group.traverse(object => {
        if (object.isMesh) {
          meshes++;
          const colors = object.geometry.getAttribute('color');
          const values = new Set(
            Array.from(
              { length: colors.count },
              (_, vertex) => '#' + new THREE.Color().fromBufferAttribute(colors, vertex).getHexString(),
            ),
          );
          expect(values.has(shellColors[index]), 'each snail receives its own shell paper').toBe(true);
        }
      });
      expect(meshes).toBe(1);
    }
    expect(parts).toHaveLength(3);
    for (const part of parts) {
      expect(part.key).toBeUndefined();
      expect(part.apply).toBe(snailCrawl);
      expect(part.mesh.frustumCulled).toBe(true);
    }
  } finally {
    root.traverse(object => {
      if (object.isMesh) object.geometry.dispose();
    });
    assets.dispose();
  }
});

test('a snail crawls within a short ground patch, faces its movement, and stops for reduced motion', () => {
  const mesh = new THREE.Group();
  mesh.position.set(2, 0.34, 0.6);
  const part = {
    mesh,
    position: mesh.position.clone(),
    rotation: mesh.rotation.clone(),
    scale: mesh.scale.clone(),
    phase: 0,
  };
  const frame = (time, reduced = false) => ({ time, reduced, delta: 1 / 60, distance: 0 });
  for (let time = 0; time < 140; time += 0.5) {
    snailCrawl(part, frame(time));
    expect(Math.abs(mesh.position.x - part.position.x)).toBeLessThanOrEqual(0.18 + 1e-9);
    expect(mesh.position.y).toBe(part.position.y);
    expect(mesh.position.z).toBe(part.position.z);
    expect(Math.abs(mesh.scale.x)).toBe(part.scale.x);
    expect(Math.sign(mesh.scale.x)).toBe(Math.sign(Math.cos(time * 0.1)));
    expect(mesh.visible).toBe(true);
  }
  snailCrawl(part, frame(16, true));
  expect(mesh.position.toArray()).toEqual(part.position.toArray());
  expect(mesh.scale.toArray()).toEqual(part.scale.toArray());
  snailCrawl(part, frame(17, true));
  expect(mesh.matrixAutoUpdate).toBe(false);
});
