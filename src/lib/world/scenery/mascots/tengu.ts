import type * as THREE from 'three';
import type { SceneryContext } from '../../scene-context';
import { addPaperSprite, paperPortraits } from './paper-sprite';

/** Tengu's hood and scarf are broad, softly curved paper pieces. */
export function addTengu(
  ctx: SceneryContext,
  x: number,
  z: number,
  scale: number,
  texture: Promise<THREE.Texture>,
): Promise<void> {
  return addPaperSprite(ctx, 'tengu', paperPortraits.tengu, x, z, scale, texture);
}
