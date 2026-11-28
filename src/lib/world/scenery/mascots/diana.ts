import type * as THREE from 'three';
import type { SceneryContext } from '../../scene-context';
import { addPaperSprite, paperPortraits } from './paper-sprite';

/** Diana's hair and dress share the scene's simple layered paper style. */
export function addDiana(
  ctx: SceneryContext,
  x: number,
  z: number,
  scale: number,
  texture: Promise<THREE.Texture>,
): Promise<void> {
  return addPaperSprite(ctx, 'diana', paperPortraits.diana, x, z, scale, texture);
}
