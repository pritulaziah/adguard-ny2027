import type * as THREE from 'three';
import type { Animator, PaperCanvas, PaperMount } from '../../scene-context';
import { addPaperSprite, paperPortraits } from './paper-sprite';

/** Tengu's hood and scarf are broad, softly curved paper pieces. */
export function addTengu(
  ctx: PaperCanvas & PaperMount & Animator,
  x: number,
  z: number,
  scale: number,
  texture: Promise<THREE.Texture>,
): void {
  addPaperSprite(ctx, 'tengu', paperPortraits.tengu, x, z, scale, texture);
}
