import type { PartMotion } from '../../part-motion';

/** Fixed when the cloud is built. The frame loop only reads these numbers. */
export interface CloudDriftParameters {
  amplitude: number;
  period: number;
  phase: number;
}

/** Reduced motion leaves the cloud beside the disk, in its clear-sky rest position. */
export const cloudDrift: PartMotion = (part, frame) => {
  const drift = part.mesh.userData.cloudDrift as CloudDriftParameters;
  const offset = frame.reduced
    ? 0
    : Math.sin((frame.time * Math.PI * 2) / drift.period + drift.phase) * drift.amplitude;
  part.mesh.position.x = part.position.x + offset;
};
