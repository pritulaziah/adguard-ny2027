import type * as THREE from 'three';
import type { Animator, PaperCanvas, PaperMount } from '../../scene-context';
import { addPaperSprite, paperPortraits } from './paper-sprite';

/** Agnar uses the same rounded paper shapes as the scene's other characters. */
export function addAgnar(
  ctx: PaperCanvas & PaperMount & Animator,
  x: number,
  z: number,
  scale: number,
  texture: Promise<THREE.Texture>,
): void {
  addPaperSprite(ctx, 'agnar', paperPortraits.agnar, x, z, scale, texture);
}
