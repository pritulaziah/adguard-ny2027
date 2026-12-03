import * as THREE from 'three';
import type { MeshBasicNodeMaterial } from 'three/webgpu';
import type { PaperAssets } from '../../paper/paper-assets';
import { STORY_END } from '../../route/route';
import { seeded } from '../../random';
import {
  EFFECT_INSTANCES,
  EFFECT_OFFSET,
  INSTANCE_COUNT,
  buildShellRays,
  burstPositions,
  createFireworkMaterial,
  paintShell,
  type Ray,
} from './firework-shell';

interface Burst {
  mesh: THREE.InstancedMesh<THREE.BufferGeometry, MeshBasicNodeMaterial>;
  alpha: THREE.InstancedBufferAttribute;
  rays: Ray[];
  delay: number;
  wave: number;
}

const BURST_INTERVAL = 0.85;
const BURST_DURATION = 2.4;
const BURST_COUNT = 3;
const BURST_CYCLE = BURST_INTERVAL * BURST_COUNT;
const LAUNCH_FRACTION = 0.11;
const REDUCED_BURST_T = 0.42;
const GRAVITY = 0.38;
const MIN_SPARK_PIXELS = 2.5;

/** Spherical firework bursts with launch comets and curved glowing trails in three draw calls. */
export class FinaleFireworks {
  readonly group = new THREE.Group();
  private readonly geometry = new THREE.PlaneGeometry(1, 1);
  private readonly dummy = new THREE.Object3D();
  private bursts: Burst[] = [];
  private elapsed = 0;
  private entered = false;
  private shortLandscape = false;
  private minSparkSpan = 0;
  private sparksNeedResize = false;
  /** True while the still finale already holds every burst at zero opacity. */
  private cleared = false;

  constructor(
    _assets: PaperAssets,
    scene: THREE.Scene,
    private readonly camera: THREE.PerspectiveCamera,
    private readonly reduced: boolean,
  ) {
    this.group.name = 'paper-finale-fireworks';
    scene.add(this.group);
    for (let index = 0; index < BURST_COUNT; index++) {
      const alpha = new THREE.InstancedBufferAttribute(new Float32Array(INSTANCE_COUNT), 1);
      alpha.setUsage(THREE.DynamicDrawUsage);
      const material = createFireworkMaterial(alpha);
      const mesh = new THREE.InstancedMesh(this.geometry, material, INSTANCE_COUNT);
      mesh.name = `paper-firework-${index}`;
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      // Dynamic instances stay inside this local bound for the whole flight.
      mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, -0.08, 0), 1.2);
      mesh.boundingBox = new THREE.Box3(new THREE.Vector3(-1.1, -1.2, -0.02), new THREE.Vector3(1.1, 1.1, 0.02));
      const rays = buildShellRays(seeded(20261203 + index));
      paintShell(mesh, rays, index);
      // Keep the transparent meshes in the route precompile pass.
      mesh.position.set(STORY_END + 2 + (index - 1) * 3, 5, -4.4);
      this.group.add(mesh);
      this.bursts.push({ mesh, alpha, rays, delay: index * BURST_INTERVAL, wave: 0 });
    }
  }

  /** Uses the stage's measured size to match the two-column greeting. */
  resize(width: number, height: number): void {
    this.shortLandscape = height <= 600 && width >= height;
    this.minSparkSpan = (MIN_SPARK_PIXELS * 2) / Math.max(height, 1);
    this.sparksNeedResize = true;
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
      for (const burst of this.bursts) burst.mesh.material.opacity = 0;
      return;
    }
    this.cleared = false;
    const entering = !this.entered;
    if (entering) {
      this.entered = true;
      this.elapsed = 0;
    } else if (!this.reduced) this.elapsed += delta;
    const positions = burstPositions(this.shortLandscape, portrait, this.camera.aspect);
    const halfHeight = 12 * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
    for (let index = 0; index < this.bursts.length; index++) {
      const burst = this.bursts[index];
      const elapsed = this.elapsed - burst.delay;
      const age = elapsed % BURST_CYCLE;
      if (!this.reduced && (elapsed < 0 || age > BURST_DURATION)) {
        if (burst.mesh.material.opacity !== 0) burst.mesh.material.opacity = 0;
        continue;
      }
      const progress = this.reduced ? LAUNCH_FRACTION + REDUCED_BURST_T * (1 - LAUNCH_FRACTION) : age / BURST_DURATION;
      const wave = this.reduced ? 0 : Math.floor(elapsed / BURST_CYCLE);
      if (wave !== burst.wave) {
        burst.wave = wave;
        paintShell(burst.mesh, burst.rays, index + wave * BURST_COUNT);
      }
      const [x, y, radius] = positions[(index + wave * BURST_COUNT) % positions.length];
      burst.mesh.position
        .set(x * halfHeight * this.camera.aspect, y * halfHeight, -12)
        .applyMatrix4(this.camera.matrixWorld);
      burst.mesh.quaternion.copy(this.camera.quaternion);
      const burstT = this.reduced ? REDUCED_BURST_T : Math.max(0, (progress - LAUNCH_FRACTION) / (1 - LAUNCH_FRACTION));
      burst.mesh.material.opacity = this.reduced
        ? 0.92
        : progress < LAUNCH_FRACTION
          ? 0.96
          : 0.98 * (1 - THREE.MathUtils.smoothstep(burstT, 0.54, 1));
      burst.mesh.scale.setScalar(halfHeight * radius);
      if (!this.reduced || entering || this.sparksNeedResize)
        this.updateBurst(burst, progress, burstT, this.minSparkSpan / radius);
    }
    this.sparksNeedResize = false;
  }

  private setQuad(
    burst: Burst,
    index: number,
    x: number,
    y: number,
    z: number,
    rot: number,
    sx: number,
    sy: number,
    alpha: number,
  ): void {
    this.dummy.position.set(x, y, z);
    this.dummy.rotation.set(0, 0, rot);
    this.dummy.scale.set(sx, sy, 1);
    this.dummy.updateMatrix();
    burst.mesh.setMatrixAt(index, this.dummy.matrix);
    burst.alpha.array[index] = alpha;
  }

  private updateBurst(burst: Burst, progress: number, burstT: number, minWidth: number): void {
    if (!this.reduced && progress < LAUNCH_FRACTION) {
      for (let i = 0; i < EFFECT_OFFSET; i++) this.setQuad(burst, i, 0, 0, 0, 0, 0, 0, 0);
      const u = progress / LAUNCH_FRACTION;
      const headY = -0.76 * (1 - u) * (1 - u);
      const tailLen = 0.34 * (1 - u * 0.45);
      const width = Math.max(0.036, minWidth * 1.1);
      this.setQuad(burst, EFFECT_OFFSET, 0, headY, 0.01, 0, width * 1.5, width * 1.5, 1);
      for (let step = 1; step < EFFECT_INSTANCES; step++) {
        const f = step / (EFFECT_INSTANCES - 1);
        const segLen = tailLen / (EFFECT_INSTANCES - 1);
        const segY = headY - (step - 0.5) * segLen;
        this.setQuad(
          burst,
          EFFECT_OFFSET + step,
          0,
          segY,
          -step * 0.002,
          0,
          width * (1 - f * 0.55),
          segLen * 1.5,
          (1 - f * 0.72) * 0.88,
        );
      }
      burst.mesh.instanceMatrix.needsUpdate = true;
      burst.alpha.needsUpdate = true;
      return;
    }

    for (const ray of burst.rays) {
      const fade = THREE.MathUtils.clamp((ray.life - burstT) / 0.24, 0, 1);
      const width = Math.max(ray.width, minWidth);
      const twinkle = !this.reduced && burstT > 0.48 ? 0.72 + 0.28 * Math.sin(burstT * 38 + ray.phase) : 1;
      const tailT = Math.max(0, burstT - ray.trail * Math.min(1, burstT / 0.16));
      const trailSteps = ray.segments - 1;
      const drag0 = (1 - Math.exp(-ray.drag * burstT)) / ray.drag;
      let prevX = ray.vx * drag0;
      let prevY = ray.vy * drag0 - 0.5 * GRAVITY * burstT * burstT;
      const headSize = width * 1.55 * fade;
      this.setQuad(burst, ray.offset, prevX, prevY, 0.008, 0, headSize, headSize, fade * twinkle);
      for (let step = 1; step <= trailSteps; step++) {
        const t = burstT + ((tailT - burstT) * step) / trailSteps;
        const drag = (1 - Math.exp(-ray.drag * t)) / ray.drag;
        const nextX = ray.vx * drag;
        const nextY = ray.vy * drag - 0.5 * GRAVITY * t * t;
        const dx = prevX - nextX;
        const dy = prevY - nextY;
        const ratio = (step - 0.5) / trailSteps;
        const segWidth = width * (1 - ratio * 0.68) * fade;
        this.setQuad(
          burst,
          ray.offset + step,
          (prevX + nextX) * 0.5,
          (prevY + nextY) * 0.5,
          -step * 0.002,
          Math.atan2(dy, dx) - Math.PI / 2,
          segWidth,
          Math.max(segWidth * 1.1, Math.hypot(dx, dy) * 1.48),
          fade * (1 - ratio * 0.72) * 0.94,
        );
        prevX = nextX;
        prevY = nextY;
      }
    }

    const flash = !this.reduced && burstT < 0.16 ? Math.sin((burstT / 0.16) * Math.PI) : 0;
    this.setQuad(burst, EFFECT_OFFSET, 0, 0, 0.012, 0, 0.26 * flash, 0.26 * flash, flash * 0.96);
    this.setQuad(burst, EFFECT_OFFSET + 1, 0, 0, 0.01, 0, 0.46 * flash, 0.46 * flash, flash * 0.5);
    this.setQuad(burst, EFFECT_OFFSET + 2, 0, 0, 0, 0, 0, 0, 0);
    this.setQuad(burst, EFFECT_OFFSET + 3, 0, 0, 0, 0, 0, 0, 0);
    burst.mesh.instanceMatrix.needsUpdate = true;
    burst.alpha.needsUpdate = true;
  }

  /** Releases the shared quad geometry, firework materials, and instance buffers. */
  destroy(): void {
    if (this.bursts.length === 0) return;
    this.group.removeFromParent();
    for (const burst of this.bursts) {
      burst.mesh.dispose();
      burst.mesh.material.dispose();
    }
    this.geometry.dispose();
    this.bursts.length = 0;
  }
}
