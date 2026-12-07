import type * as THREE from 'three';
import type { MascotName } from '../../../content/i18n';
import { FINALE_MASCOTS, FINALE_MASCOT_Z } from '../../route/finale';
import type { PaperCanvas, PaperMount } from '../../scene-context';
import { addAgnar } from './agnar';
import { addTengu } from './tengu';
import { addDiana } from './diana';

export { PORTRAIT_LOAD_AHEAD, PortraitLoad } from './portrait-load';

/**
 * The three gift-givers stand together in front of the final tree. Their sprites
 * build now; the pictures arrive when the route nears the finale.
 */
export function addFinaleMascots(
  ctx: PaperCanvas & PaperMount,
  portraits: Record<MascotName, Promise<THREE.Texture>>,
): void {
  addAgnar(ctx, FINALE_MASCOTS.agnar, FINALE_MASCOT_Z, 1.0, portraits.agnar);
  addTengu(ctx, FINALE_MASCOTS.tengu, FINALE_MASCOT_Z, 1.0, portraits.tengu);
  addDiana(ctx, FINALE_MASCOTS.diana, FINALE_MASCOT_Z, 1.0, portraits.diana);
}
