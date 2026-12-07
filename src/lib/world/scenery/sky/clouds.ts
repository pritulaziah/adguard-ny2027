import type * as THREE from 'three';
import type { CanvasAndAnimator } from '../../scene-context';
import { cloudDrift, type CloudDriftParameters } from './cloud-motion';

/** Reuse one existing cloud to pass in front of a sun or moon. */
export interface CloudPass {
  index: number;
  x: number;
  y: number;
  z: number;
  period: number;
  phase: number;
}

/** One folded-paper cloud, with a separate depth band for every overlapping cut. */
function addCloud(
  ctx: CanvasAndAnimator,
  x: number,
  y: number,
  scale: number,
  tint: string,
  shadow: string,
  parent: THREE.Object3D,
  pass?: CloudPass,
): void {
  const cloud = ctx.detail('paper-cloud', {
    x: pass ? pass.x - 2.8 : x,
    z: pass ? pass.z + 0.3 : -8.4,
    y: pass ? pass.y - 0.2 : y,
  });
  // The sky group moves the whole sky on a tall frame, so every cloud joins it.
  parent.add(cloud.group);
  const puffs: Array<[number, number, number, number]> = [
    [-0.95, 0.0, 0.92, 0.56],
    [-0.28, 0.24, 1.15, 0.74],
    [0.45, 0.16, 1.0, 0.64],
    [1.02, -0.02, 0.78, 0.48],
    [0.05, -0.08, 2.25, 0.4],
  ];
  for (const [index, [px, py, pw, ph]] of puffs.entries()) {
    const depth = index * 0.014;
    cloud.oval(
      pw * scale,
      ph * scale,
      shadow,
      (px + 0.06) * scale,
      (py - 0.05) * scale,
      depth - 0.07,
      undefined,
      0.012,
    );
    cloud.oval(pw * scale, ph * scale, tint, px * scale, py * scale, depth, undefined, 0.012);
  }
  if (pass) {
    const drift: CloudDriftParameters = { amplitude: 3.3, period: pass.period, phase: pass.phase };
    cloud.group.userData.cloudDrift = drift;
    // The far sky remains visible beyond the normal figure cull range.
    cloud.group.userData.motionSpan = 40;
    ctx.animate(cloud.group, cloudDrift);
  }
}

/** Fifteen paper clouds. Only the three selected celestial passes move. */
export function addSkyClouds(ctx: CanvasAndAnimator, passes: readonly CloudPass[] = [], parent: THREE.Object3D): void {
  const clouds: Array<[number, number, number, string, string]> = [
    [-7.2, 7.6, 1.15, '#9eaec4', '#8d9eb6'],
    [5.8, 8.3, 1.0, '#a0b0c6', '#8f9fb7'],
    [14.2, 7.9, 1.15, '#99abc1', '#889ab1'],
    [23.8, 8.5, 1.12, '#a2b793', '#8ea680'],
    [29.4, 7.7, 1.05, '#a7bc98', '#92aa84'],
    [36.45, 8.5, 1.12, '#a2b793', '#8ea680'],
    [42.05, 7.7, 1.05, '#a7bc98', '#92aa84'],
    [47.85, 8.6, 1.22, '#98bdc6', '#83aab5'],
    [53.0, 8.6, 1.22, '#98bdc6', '#83aab5'],
    [59.0, 7.9, 1.08, '#c5a57a', '#b19167'],
    [64.5, 8.5, 1.18, '#cfa775', '#bc9362'],
    [71.5, 7.8, 1.15, '#cc9b89', '#b88777'],
    [78.5, 8.5, 1.1, '#c8978b', '#b58479'],
    [86.5, 8.2, 1.18, '#99abc4', '#879ab4'],
    [96.0, 7.6, 1.1, '#98aac2', '#8698b2'],
  ];
  for (const [index, [x, y, scale, tint, shadow]] of clouds.entries()) {
    addCloud(
      ctx,
      x,
      y,
      scale,
      tint,
      shadow,
      parent,
      passes.find(pass => pass.index === index),
    );
  }
}
