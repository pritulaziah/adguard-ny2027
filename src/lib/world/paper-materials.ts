import { AdditiveBlending, DoubleSide, InstancedBufferAttribute, Sprite, type ColorRepresentation } from 'three';
import { MeshBasicNodeMaterial, PointsNodeMaterial } from 'three/webgpu';
import {
  clamp,
  color,
  float,
  instancedBufferAttribute,
  length,
  mix,
  mod,
  pow,
  shapeCircle,
  sin,
  smoothstep,
  time,
  uniform,
  uv,
  vec2,
  vec3,
} from 'three/tsl';

type FloatNode = ReturnType<typeof float>;
type Vec3Node = ReturnType<typeof vec3>;

/** A uniform that one object animates on its own. */
export function createScalarUniform(initial = 0) {
  return uniform(initial);
}

export type ScalarUniform = ReturnType<typeof createScalarUniform>;

export interface WeatherField {
  points: Sprite;
  speed: { value: number };
}

export interface WeatherFieldOptions {
  color: ColorRepresentation;
  size: number;
  fallMin: number;
  fallRange: number;
  driftAmp: number;
  driftFreq: number;
  opacity: number;
  minY?: number;
  spanY?: number;
  soft?: boolean;
}

// WebGPU draws point primitives at one pixel, so atmospheric particles use
// instanced sprites animated in the vertex shader.
export function createWeatherField(
  positions: Float32Array,
  seeds: Float32Array,
  options: WeatherFieldOptions,
): WeatherField {
  const speed = uniform(1);
  const base = instancedBufferAttribute(new InstancedBufferAttribute(positions, 3)) as unknown as Vec3Node;
  const seed = instancedBufferAttribute(new InstancedBufferAttribute(seeds, 1)) as unknown as FloatNode;
  const minY = options.minY ?? 0.35;
  const spanY = options.spanY ?? 7.1;

  const seconds = time.mul(speed);
  const fall = seconds.mul(float(options.fallMin).add(seed.mul(options.fallRange)));
  const height = mod(base.y.sub(minY).sub(fall), spanY).add(minY);
  const drift = sin(seconds.mul(options.driftFreq).add(seed.mul(6.283))).mul(options.driftAmp);

  const disc = options.soft
    ? smoothstep(float(0.5), float(0.14), length(uv().sub(vec2(0.5, 0.5))))
    : float(shapeCircle() as unknown as FloatNode);

  const material = new PointsNodeMaterial({
    color: options.color,
    size: options.size,
    sizeAttenuation: false,
    transparent: true,
    depthWrite: false,
    opacityNode: disc.mul(options.opacity),
  });
  material.positionNode = vec3(base.x.add(drift), height, base.z);

  const points = new Sprite(material);
  points.count = seeds.length;
  // The vertex shader moves particles past the bounds of the source buffer.
  points.frustumCulled = false;
  return { points, speed };
}

export interface LanternMaterials {
  body: MeshBasicNodeMaterial;
  glow: MeshBasicNodeMaterial;
  lit: { value: number };
}

export function lanternMaterials(): LanternMaterials {
  const lit = uniform(0);

  const body = new MeshBasicNodeMaterial({ side: DoubleSide, toneMapped: false });
  body.colorNode = mix(color('#cf9c79'), color('#ffe3a1'), lit);

  const glow = new MeshBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    side: DoubleSide,
    toneMapped: false,
  });
  const falloff = pow(clamp(float(1).sub(length(uv().sub(vec2(0.5, 0.5))).mul(1.8)), 0, 1), 2.2);
  glow.colorNode = vec3(1, 0.78, 0.44).mul(falloff).mul(lit);

  return { body, glow, lit };
}
