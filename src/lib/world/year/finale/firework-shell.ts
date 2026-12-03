import * as THREE from 'three';
import { MeshBasicNodeMaterial } from 'three/webgpu';
import { float, instancedBufferAttribute, length, materialOpacity, smoothstep, uv, vec2, vec3 } from 'three/tsl';
import { AMBER, AZURE, CREAM, EMERALD, SCARLET, VIOLET } from '../../paper/paper-colors';

export interface Ray {
  vx: number;
  vy: number;
  drag: number;
  life: number;
  width: number;
  trail: number;
  phase: number;
  segments: number;
  offset: number;
  pistil: boolean;
}

export type BurstPosition = readonly [x: number, y: number, radius: number];

export const OUTER_RAYS = 28;
export const OUTER_SEGMENTS = 6;
export const INNER_RAYS = 14;
export const INNER_SEGMENTS = 4;
export const EFFECT_INSTANCES = 4;
export const EFFECT_OFFSET = OUTER_RAYS * OUTER_SEGMENTS + INNER_RAYS * INNER_SEGMENTS;
export const INSTANCE_COUNT = EFFECT_OFFSET + EFFECT_INSTANCES;

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const HOT_WHITE = new THREE.Color('#fffaf0');

type ShellPalette = readonly [outer: string, pistil: string];
export const SHELL_PALETTES: readonly ShellPalette[] = [
  [AMBER, CREAM],
  [SCARLET, AMBER],
  [AZURE, AMBER],
  [EMERALD, AMBER],
  [VIOLET, CREAM],
];

// Positions use the camera's half-view. Leave the portrait copy between bands.
const PORTRAIT_POSITIONS: readonly BurstPosition[] = [
  [-0.57, -0.01, 0.155],
  [0.57, -0.04, 0.15],
  [0, 0.9, 0.068],
  [-0.56, -0.08, 0.155],
  [0.56, 0.01, 0.15],
  [0, 0.9, 0.068],
];

const COMPACT_POSITIONS: readonly BurstPosition[] = [
  [-0.74, 0.76, 0.145],
  [0.74, 0.76, 0.145],
  [0, 0.92, 0.048],
  [-0.74, 0.77, 0.145],
  [0.74, 0.79, 0.145],
  [0, 0.92, 0.048],
];

const LANDSCAPE_POSITIONS: readonly BurstPosition[] = [
  [-0.73, 0.33, 0.27],
  [0.73, 0.52, 0.26],
  [-0.38, 0.81, 0.14],
  [-0.7, 0.56, 0.25],
  [0.74, 0.29, 0.26],
  [0.38, 0.81, 0.14],
];

// A short screen puts the greeting in two columns across the upper half.
const SHORT_POSITIONS: readonly BurstPosition[] = [
  [-0.73, -0.3, 0.2],
  [0.73, -0.24, 0.2],
  [0.62, 0.89, 0.065],
  [-0.74, -0.18, 0.2],
  [0.74, -0.34, 0.19],
  [0.72, 0.89, 0.065],
];

/** Selects the text-clear burst coordinates for the active viewport shape. */
export function burstPositions(shortLandscape: boolean, portrait: boolean, aspect: number): readonly BurstPosition[] {
  if (shortLandscape) return SHORT_POSITIONS;
  if (portrait) return PORTRAIT_POSITIONS;
  return aspect < 1.2 ? COMPACT_POSITIONS : LANDSCAPE_POSITIONS;
}

/** Soft-feathered glowing streak material shared by each burst's instanced quads. */
export function createFireworkMaterial(alpha: THREE.InstancedBufferAttribute): MeshBasicNodeMaterial {
  const material = new MeshBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    side: THREE.DoubleSide,
    blending: THREE.NormalBlending,
  });
  material.forceSinglePass = true;
  const dist = length(uv().sub(vec2(0.5, 0.5)).mul(2));
  const halo = smoothstep(float(1), float(0.14), dist);
  const core = smoothstep(float(0.55), float(0), dist);
  // Brighten the hot streak centerline while keeping the feathered halo saturated.
  material.colorNode = vec3(float(0.96).add(core.mul(0.42)));
  material.opacityNode = halo.mul(instancedBufferAttribute(alpha)).mul(materialOpacity);
  material.opacity = 0;
  return material;
}

/** Distributes outer chrysanthemum and inner pistil rays on a 3D Fibonacci sphere. */
export function buildShellRays(rng: () => number): Ray[] {
  const rays: Ray[] = [];
  let offset = 0;
  const addLayer = (count: number, segments: number, pistil: boolean) => {
    for (let i = 0; i < count; i++) {
      const zSpan = pistil ? 1.5 : 1.72;
      const z = ((i + 0.5) / count) * zSpan - zSpan / 2;
      const radial = Math.sqrt(Math.max(pistil ? 0.25 : 0.18, 1 - z * z));
      const angle = i * GOLDEN_ANGLE + (pistil ? 0.6 : 0) + (rng() - 0.5) * 0.22;
      const drag = (pistil ? 3.2 : 2.75) + rng() * 0.4;
      const speed = pistil
        ? (0.44 + rng() * 0.1) * (0.52 + 0.48 * radial)
        : (0.78 + rng() * 0.14) * (0.42 + 0.58 * radial);
      rays.push({
        vx: Math.cos(angle) * speed * drag,
        vy: Math.sin(angle) * speed * drag,
        drag,
        life: (pistil ? 0.68 : 0.84) + rng() * 0.16,
        width: (pistil ? 0.025 : 0.032) + rng() * 0.008,
        trail: (pistil ? 0.22 : 0.3) + rng() * 0.05,
        phase: rng() * Math.PI * 2,
        segments,
        offset,
        pistil,
      });
      offset += segments;
    }
  };
  addLayer(OUTER_RAYS, OUTER_SEGMENTS, false);
  addLayer(INNER_RAYS, INNER_SEGMENTS, true);
  return rays;
}

/** Paints one cohesive shell palette onto the burst's instanced colour buffer. */
export function paintShell(mesh: THREE.InstancedMesh, rays: readonly Ray[], paletteIndex: number): void {
  const [outerHex, pistilHex] = SHELL_PALETTES[paletteIndex % SHELL_PALETTES.length];
  const outer = new THREE.Color(outerHex);
  const pistil = new THREE.Color(pistilHex);
  const amber = new THREE.Color(AMBER);
  const shade = new THREE.Color();
  for (const ray of rays) {
    const base = ray.pistil ? pistil : outer;
    // Leading head glows incandescent warm-white tinted with the shell hue.
    shade.copy(base).lerp(HOT_WHITE, ray.pistil ? 0.52 : 0.58);
    mesh.setColorAt(ray.offset, shade);
    const trailSteps = ray.segments - 1;
    for (let part = 1; part < ray.segments; part++) {
      const ratio = (part - 1) / Math.max(1, trailSteps - 1);
      if (part === 1) shade.copy(base).lerp(HOT_WHITE, 0.22);
      else shade.copy(base).multiplyScalar(1 - ratio * 0.28);
      mesh.setColorAt(ray.offset + part, shade);
    }
  }
  mesh.setColorAt(EFFECT_OFFSET, HOT_WHITE);
  mesh.setColorAt(EFFECT_OFFSET + 1, shade.copy(outer).lerp(HOT_WHITE, 0.42));
  mesh.setColorAt(EFFECT_OFFSET + 2, amber);
  mesh.setColorAt(EFFECT_OFFSET + 3, shade.copy(amber).multiplyScalar(0.76));
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
}
