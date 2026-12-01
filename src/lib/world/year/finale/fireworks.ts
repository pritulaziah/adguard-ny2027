import * as THREE from 'three';
import type { MeshBasicNodeMaterial } from 'three/webgpu';
import { PaperBatch } from '../../paper/paper-batch';
import type { PaperAssets } from '../../paper/paper-assets';
import { STORY_END } from '../../route/route';

interface Burst {
  mesh: THREE.Mesh;
  material: MeshBasicNodeMaterial;
  delay: number;
}

function burstGeometry(assets: PaperAssets, index: number): THREE.BufferGeometry {
  const batch = new PaperBatch();
  const colors = ['#e9cc8c', '#d9a9b1', '#a9c2aa'];
  for (let ray = 0; ray < 12; ray++) {
    const angle = (ray / 12) * Math.PI * 2 + index * 0.2;
    const radius = ray % 2 ? 0.43 : 0.52;
    batch.add(assets.unitRect(), colors[index], {
      x: Math.cos(angle) * radius,
      y: Math.sin(angle) * radius,
      rotate: [0, 0, angle - Math.PI / 2],
      scale: [0.026, ray % 2 ? 0.23 : 0.32, 1],
    });
    if (ray % 3 === 0)
      batch.add(assets.unitStar(), '#f4dfaf', {
        x: Math.cos(angle + 0.12) * 0.88,
        y: Math.sin(angle + 0.12) * 0.88,
        z: 0.012,
        scale: [0.07, 0.07, 1],
      });
  }
  batch.add(assets.unitStar(), colors[index], { scale: [0.065, 0.065, 1] });
  return batch.build()!;
}

type BurstPosition = readonly [x: number, y: number];

const PORTRAIT_POSITIONS: readonly BurstPosition[] = [
  [-0.72, 0.04],
  [0.72, 0.04],
  [0, 0.86],
];

const LANDSCAPE_POSITIONS: readonly BurstPosition[] = [
  [-0.72, 0.25],
  [0.72, 0.4],
  [-0.55, 0.73],
];

/** Quiet paper bursts frame the greeting. Reduced motion uses small still stars. */
export class FinaleFireworks {
  readonly group = new THREE.Group();
  private bursts: Burst[] = [];
  private elapsed = 0;
  private entered = false;
  /** True while the still finale already holds every burst at zero opacity. */
  private cleared = false;

  constructor(
    private readonly assets: PaperAssets,
    scene: THREE.Scene,
    private readonly camera: THREE.PerspectiveCamera,
    private readonly reduced: boolean,
  ) {
    this.group.name = 'paper-finale-fireworks';
    scene.add(this.group);
    for (let index = 0; index < 3; index++) {
      // Each burst fades on its own delay, and opacity belongs to the material,
      // so each one takes a copy of the shared transparent sheet.
      const material = assets.transparentSheet().clone();
      material.opacity = 0;
      const geometry = reduced ? assets.unitStar().clone().scale(0.12, 0.12, 1) : burstGeometry(assets, index);
      if (reduced) {
        const color = new THREE.Color(['#e9cc8c', '#d9a9b1', '#a9c2aa'][index]);
        const values = new Float32Array(geometry.getAttribute('position').count * 3);
        for (let i = 0; i < values.length; i += 3) values.set([color.r, color.g, color.b], i);
        geometry.setAttribute('color', new THREE.BufferAttribute(values, 3));
      }
      const mesh = new THREE.Mesh(geometry, material);
      mesh.name = `paper-firework-${index}`;
      // Keep the transparent meshes in the route precompile pass.
      mesh.position.set(STORY_END + 2 + (index - 1) * 3, 5, -4.4);
      this.group.add(mesh);
      this.bursts.push({ mesh, material, delay: index * 0.85 });
    }
  }

  update(delta: number, distance: number, settled: boolean, portrait: boolean): void {
    const active = distance >= STORY_END - 0.2 && settled;
    if (!active) {
      this.entered = false;
      this.elapsed = 0;
      // The whole route runs through here before the finale, so clear the
      // bursts once and then leave the materials alone.
      if (this.cleared) return;
      this.cleared = true;
      for (const burst of this.bursts) burst.material.opacity = 0;
      return;
    }
    this.cleared = false;
    if (!this.entered) {
      this.entered = true;
      this.elapsed = 0;
    } else this.elapsed += delta;
    const positions = portrait ? PORTRAIT_POSITIONS : LANDSCAPE_POSITIONS;
    const halfHeight = 12 * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
    for (let index = 0; index < this.bursts.length; index++) {
      const burst = this.bursts[index];
      const age = (this.elapsed % 9.5) - burst.delay;
      const progress = THREE.MathUtils.clamp(age / 1.9, 0, 1);
      const [x, y] = positions[index];
      const fall = this.reduced ? 0 : progress * progress * 0.07;
      burst.mesh.position
        .set(x * halfHeight * this.camera.aspect, (y - fall) * halfHeight, -12)
        .applyMatrix4(this.camera.matrixWorld);
      burst.mesh.quaternion.copy(this.camera.quaternion);
      if (this.reduced) {
        burst.material.opacity = 0.65;
        burst.mesh.scale.setScalar((halfHeight * 0.025) / 0.12);
      } else {
        burst.material.opacity =
          age < 0 || age > 1.9
            ? 0
            : 0.72 * Math.min(1, progress / 0.12) * (1 - THREE.MathUtils.smoothstep(progress, 0.45, 1));
        const radius = portrait ? (index === 2 ? 0.035 : 0.09) : index === 2 ? 0.085 : 0.14;
        const spread = 0.18 + 0.82 * (1 - (1 - progress) ** 2);
        burst.mesh.scale.setScalar(halfHeight * radius * spread);
      }
    }
  }

  /** Removes the bursts and releases their geometry and cloned materials. */
  destroy(): void {
    this.group.removeFromParent();
    for (const burst of this.bursts) {
      burst.mesh.geometry.dispose();
      burst.material.dispose();
    }
    this.bursts.length = 0;
  }
}
