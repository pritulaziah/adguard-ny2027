import { afterEach, expect, test } from 'vitest';
import * as THREE from 'three';
import { PaperAssets } from '../../paper/paper-assets.ts';
import { PaperDetail } from '../../paper/paper-detail.ts';
import { stopX } from '../../route/route.ts';
import { BASE_FOV, CameraRig } from '../../year/camera/camera.ts';
import { cloudDrift } from './cloud-motion.ts';
import { addSkyDetails } from './sky.ts';

const built = [];

afterEach(() => {
  for (const { root, assets } of built.splice(0)) {
    root.traverse(object => {
      if (object instanceof THREE.Mesh) object.geometry.dispose();
    });
    assets.dispose();
  }
});

function sky() {
  const root = new THREE.Group();
  const assets = new PaperAssets();
  const details = [];
  const parts = [];
  addSkyDetails({
    assets,
    group: root,
    detail: (name, at) => {
      const detail = new PaperDetail(assets, root, name, at.x, at.y ?? 0.34, at.z ?? -1.1, at.scale ?? 1);
      details.push(detail);
      return detail;
    },
    animate: (mesh, apply) => {
      mesh.matrixAutoUpdate = true;
      parts.push({
        mesh,
        position: mesh.position.clone(),
        rotation: mesh.rotation.clone(),
        scale: mesh.scale.clone(),
        phase: 0,
        worldX: mesh.position.x,
        apply,
      });
    },
  });
  for (const detail of details) detail.build();
  root.updateMatrixWorld(true);
  built.push({ root, assets });
  return { root, parts };
}

function frame(time, reduced = false) {
  return { time, delta: 1 / 60, reduced, distance: 0 };
}

test('three existing clouds drift and all fifteen clouds still use one named mesh each', () => {
  const { root, parts } = sky();
  const clouds = root.getObjectsByProperty('name', 'paper-cloud');
  expect(clouds).toHaveLength(15);
  expect(parts).toHaveLength(3);
  for (const part of parts) {
    expect(part.apply).toBe(cloudDrift);
    expect(part.mesh.userData.motionSpan).toBeGreaterThanOrEqual(30);
  }
  for (const cloud of clouds) {
    const meshes = cloud.children.filter(child => child instanceof THREE.Mesh);
    expect(meshes).toHaveLength(1);
    expect(meshes[0].name).toBe('paper-cloud-mesh');
  }
});

test.each([
  [0, 0, 0],
  [4, 1, 1],
  [10, 2, 2],
])('the cloud at stop %s covers its celestial disk and leaves it clear at rest', (stop, cloudIndex, lightIndex) => {
  const { root, parts } = sky();
  const moons = root.getObjectsByProperty('name', 'paper-moon').sort((a, b) => a.position.x - b.position.x);
  const lights = [moons[0], root.getObjectByName('paper-sun'), moons[1]];
  const light = lights[lightIndex];
  const part = parts[cloudIndex];
  const point = light.localToWorld(new THREE.Vector3(lightIndex === 1 ? 0 : -0.4, 0, 0.03));
  const ray = new THREE.Raycaster();
  const projected = new THREE.Vector3();
  const cloud = part.mesh;

  for (const [width, height] of [
    [1440, 900],
    [390, 844],
  ]) {
    const camera = new THREE.PerspectiveCamera(BASE_FOV, width / height, 0.1, 100);
    const rig = new CameraRig(camera, false);
    rig.resize(width, height);
    rig.update(1, true, stopX(stop), 0);
    projected.copy(point).project(camera);
    ray.setFromCamera(new THREE.Vector2(projected.x, projected.y), camera);
    expect(ray.intersectObject(light, true).length, 'sample lies on the paper disk').toBeGreaterThan(0);

    cloudDrift(part, frame(0, true));
    root.updateMatrixWorld(true);
    expect(ray.intersectObject(cloud, true), 'reduced motion keeps the disk visible').toHaveLength(0);

    let covered = false;
    let cleared = false;
    for (let time = 0; time < 90; time += 0.5) {
      cloudDrift(part, frame(time));
      root.updateMatrixWorld(true);
      const hits = ray.intersectObjects([light, cloud], true);
      const first = hits[0]?.object;
      covered ||= first?.parent === cloud;
      cleared ||= first?.parent === light;
    }
    expect(covered, `${width}×${height}: the cloud passes in front of the lit disk`).toBe(true);
    expect(cleared, `${width}×${height}: the cloud passes away again`).toBe(true);
  }
});

test('cloud drift stays slow, preserves its paper plane, and restores the clear-sky rest position', () => {
  const { parts } = sky();
  for (const part of parts) {
    let previous = part.position.x;
    let moved = 0;
    for (let step = 0; step <= 5400; step++) {
      cloudDrift(part, frame(step / 60));
      const x = part.mesh.position.x;
      if (step > 0) expect(Math.abs(x - previous)).toBeLessThan(0.006);
      moved = Math.max(moved, Math.abs(x - part.position.x));
      previous = x;
      expect(part.mesh.position.y).toBe(part.position.y);
      expect(part.mesh.position.z).toBe(part.position.z);
      expect(part.mesh.rotation.toArray()).toEqual(part.rotation.toArray());
      expect(part.mesh.scale.toArray()).toEqual(part.scale.toArray());
    }
    expect(moved).toBeGreaterThan(2.5);
    expect(moved).toBeLessThanOrEqual(3.5);
    cloudDrift(part, frame(21, true));
    expect(part.mesh.position.toArray()).toEqual(part.position.toArray());
  }
});
