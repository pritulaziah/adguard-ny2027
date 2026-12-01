import { AdditiveBlending, DoubleSide, InstancedBufferAttribute, Sprite, type ColorRepresentation } from 'three';
import { MeshBasicNodeMaterial, PointsNodeMaterial } from 'three/webgpu';
import {
  abs,
  clamp,
  color,
  cos,
  float,
  instancedBufferAttribute,
  length,
  mix,
  mod,
  pow,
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

export type WeatherShape = 'disc' | 'soft' | 'leaf';

export interface WeatherField {
  points: Sprite;
  speed: { value: number };
}

export interface WeatherFieldOptions {
  color: ColorRepresentation;
  palette?: readonly ColorRepresentation[];
  size: number;
  sizeRange?: number;
  fallMin: number;
  fallRange: number;
  windX?: number;
  driftAmp: number;
  driftFreq: number;
  gustAmp?: number;
  gustFreq?: number;
  opacity: number;
  minY?: number;
  spanY?: number;
  minX?: number;
  spanX?: number;
  fadeStart?: number;
  fadeEnd?: number;
  soft?: boolean;
  shape?: WeatherShape;
  spin?: number;
}

function particleMask(
  shape: WeatherShape,
  seconds: FloatNode,
  seed: FloatNode,
  options: WeatherFieldOptions,
): FloatNode {
  const centered = uv().sub(vec2(0.5, 0.5));
  if (shape === 'soft') {
    return smoothstep(float(0.5), float(0.12), length(centered)) as unknown as FloatNode;
  }
  if (shape === 'leaf') {
    const angle = seed.mul(6.283).add(seconds.mul(float(options.spin ?? 1.8).mul(float(0.65).add(seed.mul(0.7)))));
    const c = cos(angle);
    const s = sin(angle);
    const rx = centered.x.mul(c).sub(centered.y.mul(s));
    const ry = centered.x.mul(s).add(centered.y.mul(c));
    const leafDist = length(vec2(rx.mul(0.88), ry.mul(1.55).add(abs(rx).mul(0.28))));
    return smoothstep(float(0.47), float(0.3), leafDist) as unknown as FloatNode;
  }
  return smoothstep(float(0.5), float(0.3), length(centered)) as unknown as FloatNode;
}

// WebGPU draws point primitives at one pixel, so atmospheric particles use
// instanced sprites animated in the vertex shader.
export function createWeatherField(
  positions: Float32Array,
  seeds: Float32Array,
  options: WeatherFieldOptions,
  colors?: Float32Array,
): WeatherField {
  const speed = uniform(1);
  const base = instancedBufferAttribute(new InstancedBufferAttribute(positions, 3)) as unknown as Vec3Node;
  const seed = instancedBufferAttribute(new InstancedBufferAttribute(seeds, 1)) as unknown as FloatNode;
  const minY = options.minY ?? 0.35;
  const spanY = options.spanY ?? 7.1;

  const seconds = time.mul(speed) as unknown as FloatNode;
  const fall = seconds.mul(float(options.fallMin).add(seed.mul(options.fallRange)));
  const height = mod(base.y.sub(minY).sub(fall), spanY).add(minY);

  const gust = options.gustAmp
    ? sin(seconds.mul(options.gustFreq ?? 0.65).add(base.x.mul(0.22))).mul(options.gustAmp)
    : float(0);
  const sway = sin(seconds.mul(options.driftFreq).add(seed.mul(6.283)))
    .add(sin(seconds.mul(options.driftFreq * 1.9).add(seed.mul(13.1))).mul(0.45))
    .mul(float(options.driftAmp).add(gust));

  const windX = options.windX ?? 0;
  const hasWrap = windX !== 0 && options.minX !== undefined && options.spanX !== undefined && options.spanX > 0;
  const wrappedX = hasWrap
    ? mod(
        base.x.sub(options.minX!).add(seconds.mul(float(windX).mul(float(0.78).add(seed.mul(0.44))))),
        options.spanX!,
      ).add(options.minX!)
    : base.x;

  const shape: WeatherShape = options.shape ?? (options.soft ? 'soft' : 'disc');
  let mask = particleMask(shape, seconds, seed, options);

  if (options.minX !== undefined && options.spanX !== undefined && options.spanX > 0) {
    const start = options.minX;
    const end = options.minX + options.spanX;
    if (options.fadeStart && options.fadeStart > 0) {
      mask = mask.mul(smoothstep(float(start), float(start + options.fadeStart), wrappedX)) as unknown as FloatNode;
    }
    if (options.fadeEnd && options.fadeEnd > 0) {
      mask = mask.mul(smoothstep(float(end), float(end - options.fadeEnd), wrappedX)) as unknown as FloatNode;
    }
  }

  const material = new PointsNodeMaterial({
    color: options.color,
    size: options.size,
    sizeAttenuation: false,
    transparent: true,
    depthWrite: false,
    opacityNode: mask.mul(options.opacity),
  });
  if (options.sizeRange) {
    const minFactor = 1 - options.sizeRange * 0.5;
    material.sizeNode = float(options.size).mul(float(minFactor).add(seed.mul(options.sizeRange)));
  }
  if (colors) {
    material.colorNode = instancedBufferAttribute(new InstancedBufferAttribute(colors, 3)) as unknown as Vec3Node;
  }
  material.positionNode = vec3(wrappedX.add(sway), height, base.z);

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
