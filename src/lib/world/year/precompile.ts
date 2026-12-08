import * as THREE from 'three';
import type { WebGPURenderer } from 'three/webgpu';
import { STORY_Z, TRACK_LENGTH } from '../route/route';

/** The widest field of view a perspective camera accepts for the pass. */
const MAX_FOV = 178;

/**
 * The vertical field of view that still contains the eight corners of `box`,
 * with the camera at its current position and orientation. A corner at or
 * behind the camera has no angle, so the pass then takes the widest view.
 */
function fovForBox(camera: THREE.PerspectiveCamera, box: THREE.Box3): number {
  const inverse = new THREE.Matrix4().copy(camera.matrixWorld).invert();
  const corner = new THREE.Vector3();
  let half = 0;
  for (let index = 0; index < 8; index++) {
    corner.set(index & 1 ? box.max.x : box.min.x, index & 2 ? box.max.y : box.min.y, index & 4 ? box.max.z : box.min.z);
    corner.applyMatrix4(inverse);
    const depth = -corner.z;
    if (depth <= 1e-3) return MAX_FOV;
    half = Math.max(half, Math.atan2(Math.abs(corner.y), depth), Math.atan2(Math.abs(corner.x) / camera.aspect, depth));
  }
  return THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(half * 2), camera.fov, MAX_FOV);
}

/**
 * Places the camera for the precompile pass: one wide view from the middle of
 * the route. The field of view comes from the scene bounds, so a longer route
 * or a new object near the end cannot leave a mesh outside the pass.
 */
export function precompileView(camera: THREE.PerspectiveCamera, scene: THREE.Scene): void {
  camera.position.x = TRACK_LENGTH / 2;
  camera.lookAt(TRACK_LENGTH / 2, 3.05, STORY_Z + 0.18);
  camera.updateMatrixWorld(true);
  scene.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(scene);
  camera.fov = fovForBox(camera, box);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld(true);
}

// compileAsync only builds pipelines for objects inside the current view.
// One very wide pass from the middle of the route covers every station, so
// the ride does not compile shaders on the way. The pass takes its own camera:
// a resize that lands during the await must not be overwritten by a restore of
// a stale field of view.
export async function precompileRoute(
  renderer: WebGPURenderer,
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera,
): Promise<void> {
  const pass = new THREE.PerspectiveCamera(camera.fov, camera.aspect, camera.near, camera.far);
  pass.position.copy(camera.position);
  pass.quaternion.copy(camera.quaternion);
  pass.updateMatrixWorld(true);
  precompileView(pass, scene);
  await renderer.compileAsync(scene, pass);
}
