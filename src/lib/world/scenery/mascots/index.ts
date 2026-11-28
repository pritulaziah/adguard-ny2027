import type * as THREE from 'three';
import type { MascotInteraction } from '../../../content/i18n';
import { FINALE_MASCOTS } from '../../finale';
import type { SceneryContext } from '../../scene-context';
import { addAgnar } from './agnar';
import { addTengu } from './tengu';
import { addDiana } from './diana';

export { loadPortraits } from './paper-sprite';

/**
 * The three gift-givers stand together in front of the final tree. Their
 * portraits load while the scene builds, so this returns one promise per
 * sprite instead of waiting here.
 */
export function addFinaleMascots(
  ctx: SceneryContext,
  portraits: Record<MascotInteraction, Promise<THREE.Texture>>,
): Promise<void>[] {
  return [
    addAgnar(ctx, FINALE_MASCOTS.agnar, -0.95, 1.0, portraits.agnar),
    addTengu(ctx, FINALE_MASCOTS.tengu, -1.0, 1.0, portraits.tengu),
    addDiana(ctx, FINALE_MASCOTS.diana, -0.95, 1.0, portraits.diana),
  ];
}
