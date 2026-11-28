import type * as THREE from 'three';
import type { SceneryContext } from '../../scene-context';
import { addPaperSprite, paperPortraits } from './paper-sprite';

/** Agnar uses the same rounded paper shapes as the scene's other characters. */
export function addAgnar(
  ctx: SceneryContext,
  x: number,
  z: number,
  scale: number,
  texture: Promise<THREE.Texture>,
): Promise<void> {
  return addPaperSprite(ctx, 'agnar', paperPortraits.agnar, x, z, scale, texture);
}
