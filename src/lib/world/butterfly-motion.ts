import * as THREE from 'three';
import type { PartMotion } from './part-motion';
import { SEASON_BORDERS } from './seasons';

/** Wing beats per second. A butterfly beats slower than a dragonfly. */
const BEAT_HZ = 2.2;

/**
 * A butterfly drifts in a slow loop around its flower. It never darts between
 * perches, and it turns its body instead of flipping a full half-turn.
 */
export const butterfly: PartMotion = (part, frame) => {
  const mesh = part.mesh;
  const visible = frame.distance >= SEASON_BORDERS.summer && frame.distance < SEASON_BORDERS.autumn;
  mesh.visible = visible;
  const fade = Math.min(
    THREE.MathUtils.smoothstep(frame.distance, SEASON_BORDERS.summer, SEASON_BORDERS.summer + 1.2),
    1 - THREE.MathUtils.smoothstep(frame.distance, SEASON_BORDERS.autumn - 1.2, SEASON_BORDERS.autumn),
  );
  mesh.scale.copy(part.scale).multiplyScalar(fade);
  if (!visible || frame.reduced) {
    mesh.position.copy(part.position);
    mesh.rotation.copy(part.rotation);
    return;
  }

  const t = frame.time + part.phase;
  mesh.position.set(
    part.position.x + Math.sin(t * 0.42) * 0.42 + Math.sin(t * 0.93 + 1.7) * 0.06,
    part.position.y + Math.sin(t * 0.61 + 0.8) * 0.16 + Math.sin(t * 1.9) * 0.025,
    part.position.z + Math.sin(t * 0.37 + 2.3) * 0.08,
  );

  // A slow heading and a small bank follow the drift.
  mesh.rotation.set(
    part.rotation.x,
    part.rotation.y + Math.cos(t * 0.42) * 0.2,
    part.rotation.z + Math.cos(t * 0.61 + 0.8) * 0.07,
  );
};

/**
 * A soft flap. Both sides rise and fall together, so the paper stays a pair of
 * wings. The hind wing lags a quarter beat behind the fore wing.
 */
export const butterflyWing: PartMotion = (part, frame) => {
  const side = (part.mesh.userData.wingSide as number) ?? 1;
  const pair = (part.mesh.userData.wingPair as number) ?? 1;
  if (frame.reduced) {
    part.mesh.rotation.copy(part.rotation);
    return;
  }
  // Every wing of one insect shares one beat phase. Separate phases made the
  // two sides of the same butterfly move against each other.
  const shared = typeof part.mesh.userData.butterflyPhase === 'number' ? part.mesh.userData.butterflyPhase : part.phase;
  const fore = pair > 0;
  const beat = Math.sin(frame.time * Math.PI * 2 * BEAT_HZ + shared + (fore ? 0 : 0.35));
  part.mesh.rotation.z = part.rotation.z + side * beat * (fore ? 0.34 : 0.27);
  part.mesh.rotation.y = part.rotation.y + side * (fore ? 0.1 : 0.04) + side * beat * 0.03;
};
