import * as THREE from 'three';
import type { PaperAssets } from '../paper/paper-assets';
import { paint } from '../paper/paper-geometry';
import { ROAD_Z } from '../route/route';
import { VAN_EXHAUST_OUTLET } from './retro-van';

const LIFETIME = 0.85;
const CAPACITY = 5;
const COLORS = ['#d5cfc4', '#e5dbcb'];

interface ExhaustPuff {
  age: number;
  x: number;
  y: number;
  drift: number;
  /** True while the instance holds a drawn puff, so a dead one clears once. */
  drawn: boolean;
}

/**
 * Five paper puffs leave the rear of the van as it moves forward.
 * Each puff fades over less than a second.
 * One instanced mesh keeps them in one draw call.
 */
export class VanExhaust {
  private readonly puffs: ExhaustPuff[];
  private readonly mesh: THREE.InstancedMesh;
  private readonly dummy = new THREE.Object3D();
  private untilNextPuff = 0;

  constructor(assets: PaperAssets, scene: THREE.Scene) {
    // The sheet colour stays white, so the instance colour alone tints a puff.
    const geometry = paint(assets.oval(0.18, 0.105, 0.018), '#ffffff');
    this.mesh = new THREE.InstancedMesh(geometry, assets.sheet(), CAPACITY);
    this.mesh.name = 'paper-van-exhaust';
    this.mesh.count = 0;
    this.mesh.visible = false;
    this.mesh.frustumCulled = false;
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    const colors = new Float32Array(CAPACITY * 3);
    const color = new THREE.Color();
    this.dummy.scale.setScalar(0);
    this.dummy.updateMatrix();
    for (let index = 0; index < CAPACITY; index++) {
      color.set(COLORS[index % 2]);
      colors.set([color.r, color.g, color.b], index * 3);
      // A puff that is not alive keeps a zero scale and draws nothing.
      this.mesh.setMatrixAt(index, this.dummy.matrix);
    }
    this.mesh.instanceColor = new THREE.InstancedBufferAttribute(colors, 3);
    scene.add(this.mesh);

    this.puffs = Array.from({ length: CAPACITY }, () => ({ age: LIFETIME, x: 0, y: 0, drift: 0, drawn: false }));
  }

  update(vanX: number, speed: number, delta: number, reduced: boolean, lift = 0, pitch = 0): void {
    let alive = 0;
    let changed = false;
    for (let index = 0; index < this.puffs.length; index++) {
      const entry = this.puffs[index];
      // Reverse travel clears the trail before the van can drive through it.
      entry.age = speed < 0 ? LIFETIME : Math.min(entry.age + delta, LIFETIME);
      const progress = entry.age / LIFETIME;
      const live = !reduced && progress < 1;
      if (live) {
        alive++;
        const scale = 1.25 * Math.sin(Math.PI * progress) + 0.38 * (1 - progress);
        this.dummy.position.set(
          entry.x + entry.drift * progress,
          entry.y + 0.29 * progress,
          ROAD_Z + VAN_EXHAUST_OUTLET.z,
        );
        this.dummy.scale.setScalar(scale);
        this.dummy.updateMatrix();
        this.mesh.setMatrixAt(index, this.dummy.matrix);
        changed = true;
      } else if (entry.drawn) {
        this.dummy.position.set(0, 0, 0);
        this.dummy.scale.setScalar(0);
        this.dummy.updateMatrix();
        this.mesh.setMatrixAt(index, this.dummy.matrix);
        changed = true;
      }
      entry.drawn = live;
    }

    this.mesh.visible = alive > 0;
    this.mesh.count = alive > 0 ? CAPACITY : 0;
    if (changed) this.mesh.instanceMatrix.needsUpdate = true;

    if (reduced || speed < 0.6) {
      this.untilNextPuff = 0;
      return;
    }
    this.untilNextPuff -= delta;
    if (this.untilNextPuff > 0) return;

    const free = this.puffs.find(entry => entry.age >= LIFETIME);
    if (!free) return;
    // Leave a gap beyond the pipe, including when the van tilts on the bridge.
    const x = VAN_EXHAUST_OUTLET.x - 0.06;
    const y = VAN_EXHAUST_OUTLET.y;
    const cosine = Math.cos(pitch);
    const sine = Math.sin(pitch);
    free.age = 0;
    free.x = vanX + x * cosine - y * sine;
    free.y = 0.34 + lift + x * sine + y * cosine;
    free.drift = -Math.sign(speed) * 0.45;
    this.untilNextPuff = 0.2;
  }

  /** Removes the puffs and releases their instance buffer and geometry. */
  destroy(): void {
    this.mesh.removeFromParent();
    this.mesh.geometry.dispose();
    this.mesh.dispose();
    this.puffs.length = 0;
  }
}
