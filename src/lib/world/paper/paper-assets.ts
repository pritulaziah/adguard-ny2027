import {
  Color,
  DataTexture,
  DoubleSide,
  LinearFilter,
  LinearMipmapLinearFilter,
  RepeatWrapping,
  type BufferGeometry,
  type ColorRepresentation,
  type Material,
  type Texture,
} from 'three';
import { MeshBasicNodeMaterial } from 'three/webgpu';
import { attribute, color, float, mix, positionWorld, sin, smoothstep, texture, uv, vec2 } from 'three/tsl';
import { RIVER_BLUE, RIVER_DEEP, RIVER_HAZE, RIVER_SHALLOWS } from './paper-colors';
import {
  CURVE_SEGMENTS,
  FACE_DEPTH,
  createUnitBirchLeafGeometry,
  createUnitLeafGeometry,
  createUnitMapleLeafGeometry,
  createUnitOakLeafGeometry,
  createUnitOvalGeometry,
  createUnitRectGeometry,
  createUnitStarGeometry,
  curveSegmentsForSize,
} from './paper-geometry';
import type { ScalarUniform } from './paper-materials';
import { seeded } from '../random';
import type { SeasonalRamp } from '../route/seasons';

/** How the seasonally blended sheet samples its grain and colour ramp. */
export interface SeasonalPaperOptions {
  verticalWash?: number;
  grainStrength?: number;
  grainScale?: number;
  cameraX?: ScalarUniform;
  colorSpread?: number;
}

// Paper grain is one small shared noise texture, sampled in the shader. A
// procedural noise node made the GPU shader compiler stall for seconds.
const GRAIN_SIZE = 256;
const DEFAULT_GRAIN_STRENGTH = 0.085;
/** The grain is part of the look, so it stays the same on every load. */
const GRAIN_SEED = 2026;

/**
 * Every shared resource of one paper world: the grain texture, the two sheet
 * materials, and each cached shape and wheel geometry. A world creates one and
 * disposes it as a whole, so its teardown cannot forget a cache that a later
 * change adds, and a second world can build while this one still lives.
 *
 * `owns()` names these resources for the scene sweep, which then leaves them
 * to this owner instead of releasing them a second time.
 */
export class PaperAssets {
  private grainTexture: DataTexture | null = null;
  private sheetMaterial: MeshBasicNodeMaterial | null = null;
  private transparentMaterial: MeshBasicNodeMaterial | null = null;
  private readonly templates = new Map<string, BufferGeometry>();
  /** Everything this owner releases in `dispose`. */
  private readonly owned = new Set<BufferGeometry | Material | Texture>();

  /** Number of cached templates, shapes and wheels together. A test helper. */
  get templateCount(): number {
    return this.templates.size;
  }

  /** The one sheet that every paper shape shares. */
  sheet(): MeshBasicNodeMaterial {
    if (this.sheetMaterial) return this.sheetMaterial;

    const material = new MeshBasicNodeMaterial({ side: DoubleSide, toneMapped: false });
    const sheet = vec2(positionWorld.x.add(positionWorld.z.mul(0.37)), positionWorld.y.add(positionWorld.z.mul(0.61)));
    const grain = texture(this.grain(), sheet.mul(0.55)).r.sub(0.5).mul(DEFAULT_GRAIN_STRENGTH);
    material.colorNode = attribute('color', 'vec3').add(grain);

    this.sheetMaterial = material;
    this.owned.add(material);
    return material;
  }

  /**
   * One transparent copy of the sheet. A shape that fades on its own clones
   * this, because the opacity belongs to the material.
   */
  transparentSheet(): MeshBasicNodeMaterial {
    if (this.transparentMaterial) return this.transparentMaterial;
    const material = this.sheet().clone();
    material.transparent = true;
    material.depthWrite = false;
    this.transparentMaterial = material;
    this.owned.add(material);
    return material;
  }

  /** A new seasonally blended sheet. The caller owns it, not this class. */
  seasonal(ramp: SeasonalRamp, options: SeasonalPaperOptions = {}): MeshBasicNodeMaterial {
    const {
      verticalWash = 0,
      grainStrength = DEFAULT_GRAIN_STRENGTH,
      grainScale = 0.55,
      cameraX,
      colorSpread = 1,
    } = options;
    const material = new MeshBasicNodeMaterial({ side: DoubleSide, toneMapped: false });

    const sampleX = cameraX && colorSpread < 1 ? mix(cameraX, positionWorld.x, float(colorSpread)) : positionWorld.x;

    const toColorNode = (hex: ColorRepresentation) => color(new Color(hex));
    let blended = mix(toColorNode(ramp.base), toColorNode(ramp.base), float(0));
    for (const stop of ramp.stops) {
      const factor = smoothstep(float(stop.from), float(stop.to), sampleX);
      blended = mix(blended, toColorNode(stop.color), factor);
    }

    if (verticalWash !== 0) {
      const heightT = smoothstep(float(0.5), float(9.5), positionWorld.y);
      const shade = mix(float(1 + verticalWash), float(1 - verticalWash), heightT);
      blended = blended.mul(shade);
    }

    const paperUV = vec2(
      positionWorld.x.add(positionWorld.z.mul(0.37)),
      positionWorld.y.add(positionWorld.z.mul(0.61)),
    );
    const grain = texture(this.grain(), paperUV.mul(grainScale)).r.sub(0.5).mul(grainStrength);
    material.colorNode = blended.add(grain);
    return material;
  }

  /** A new still water sheet with unequal paper layers. The caller owns it. */
  riverWater(): MeshBasicNodeMaterial {
    const material = new MeshBasicNodeMaterial({ side: DoubleSide, toneMapped: false });
    const coord = uv();
    const u = coord.x;
    const v = coord.y;

    // Unequal banks keep the depth layers from outlining the whole channel.
    const bend = sin(v.mul(9).add(0.6))
      .mul(0.055)
      .add(sin(v.mul(17)).mul(0.016));
    const deep = float(1).sub(smoothstep(float(0.28), float(0.31), u.add(bend)));
    const light = smoothstep(float(0.7), float(0.73), u.add(bend.mul(0.7)));
    let layered = mix(color(new Color(RIVER_BLUE)), color(new Color(RIVER_DEEP)), deep.mul(0.6));
    layered = mix(layered, color(new Color(RIVER_SHALLOWS)), light.mul(0.7));

    // Gentle aerial perspective blends the far horizon tip softly into the valley.
    const tinted = mix(color(new Color(RIVER_HAZE)), layered, smoothstep(float(0.04), float(0.42), v));
    const paperUV = vec2(
      positionWorld.x.add(positionWorld.z.mul(0.37)),
      positionWorld.y.add(positionWorld.z.mul(0.61)),
    );
    const grain = texture(this.grain(), paperUV.mul(0.55)).r.sub(0.5).mul(0.06);
    material.colorNode = tinted.add(grain);
    return material;
  }

  /**
   * Reads or creates one cached geometry. `dispose()` owns what this returns,
   * so a caller shares it instead of releasing it.
   */
  template<T extends BufferGeometry>(key: string, make: () => T): T {
    const cached = this.templates.get(key);
    if (cached) return cached as T;
    const geometry = make();
    this.templates.set(key, geometry);
    this.owned.add(geometry);
    return geometry;
  }

  /** True for a resource that this owner holds and disposes. */
  owns(resource: BufferGeometry | Material | Texture): boolean {
    return this.owned.has(resource);
  }

  /** One cached unit oval: one unit wide and one unit high, at the origin. */
  unitOval(depth = FACE_DEPTH, segments = CURVE_SEGMENTS): BufferGeometry {
    return this.template(`oval:${depth}:${segments}`, () => createUnitOvalGeometry(depth, segments));
  }

  /** One cached unit rectangle: one unit wide and one unit high, from y = 0. */
  unitRect(depth = FACE_DEPTH): BufferGeometry {
    return this.template(`rect:${depth}`, () => createUnitRectGeometry(depth));
  }

  /** One cached unit leaf: one unit wide and one unit high, from y = 0. */
  unitLeaf(depth = FACE_DEPTH): BufferGeometry {
    return this.template(`leaf:${depth}`, () => createUnitLeafGeometry(depth));
  }

  /** One cached unit maple leaf, centred at the origin. */
  unitMapleLeaf(depth = 0.022): BufferGeometry {
    return this.template(`maple:${depth}`, () => createUnitMapleLeafGeometry(depth));
  }

  /** One cached unit oak leaf, centred at the origin. */
  unitOakLeaf(depth = 0.022): BufferGeometry {
    return this.template(`oak:${depth}`, () => createUnitOakLeafGeometry(depth));
  }

  /** One cached unit birch leaf, centred at the origin. */
  unitBirchLeaf(depth = 0.022): BufferGeometry {
    return this.template(`birch:${depth}`, () => createUnitBirchLeafGeometry(depth));
  }

  /** One cached unit star. The points reach one unit from the centre. */
  unitStar(depth = FACE_DEPTH): BufferGeometry {
    return this.template(`star:${depth}`, () => createUnitStarGeometry(depth));
  }

  /** A sized oval for one mesh. The caller owns the returned geometry. */
  oval(width: number, height: number, depth = FACE_DEPTH): BufferGeometry {
    return this.unitOval(depth, curveSegmentsForSize(Math.max(width, height)))
      .clone()
      .scale(width, height, 1);
  }

  /** A sized rectangle for one mesh. The caller owns the returned geometry. */
  rect(width: number, height: number, depth = FACE_DEPTH): BufferGeometry {
    return this.unitRect(depth).clone().scale(width, height, 1);
  }

  /** Releases every texture, material, and cached geometry that this owner holds. */
  dispose(): void {
    for (const resource of this.owned) resource.dispose();
    this.owned.clear();
    this.templates.clear();
    this.sheetMaterial = null;
    this.transparentMaterial = null;
    this.grainTexture = null;
  }

  private grain(): DataTexture {
    if (this.grainTexture) return this.grainTexture;
    const random = seeded(GRAIN_SEED);
    const data = new Uint8Array(GRAIN_SIZE * GRAIN_SIZE * 4);
    for (let i = 0; i < data.length; i += 4) {
      const value = 128 + (random() - 0.5) * 110;
      data[i] = data[i + 1] = data[i + 2] = value;
      data[i + 3] = 255;
    }
    const grain = new DataTexture(data, GRAIN_SIZE, GRAIN_SIZE);
    grain.wrapS = grain.wrapT = RepeatWrapping;
    grain.magFilter = LinearFilter;
    grain.minFilter = LinearMipmapLinearFilter;
    grain.generateMipmaps = true;
    // Grazing angles on long paper sheets shimmer without anisotropic filtering.
    grain.anisotropy = 4;
    grain.needsUpdate = true;
    this.grainTexture = grain;
    this.owned.add(grain);
    return grain;
  }
}
