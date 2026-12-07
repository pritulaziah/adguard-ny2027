import type { PartMotion } from '../../part-motion';

/** A tiny crawl turns at each end. Mirroring keeps the painted shell facing the reader. */
export const snailCrawl: PartMotion = (part, frame) => {
  if (frame.reduced) {
    if (part.mesh.position.equals(part.position) && part.mesh.scale.equals(part.scale)) {
      part.mesh.matrixAutoUpdate = false;
      return;
    }
    part.mesh.matrixAutoUpdate = true;
    part.mesh.position.copy(part.position);
    part.mesh.scale.copy(part.scale);
    return;
  }
  const time = (frame.time + part.phase) * 0.1;
  part.mesh.matrixAutoUpdate = true;
  part.mesh.position.x = part.position.x + Math.sin(time) * 0.18;
  part.mesh.scale.x = part.scale.x * (Math.cos(time) < 0 ? -1 : 1);
};
