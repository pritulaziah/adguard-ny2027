import * as THREE from 'three';
import { createScalarUniform, type ScalarUniform } from '../../paper/paper-materials';
import { FOREGROUND_Z, GROUND_TOP_Y, STORY_Z, routeProgress } from '../../route/route';
import { WALL_RAMP, sampleRampColor } from '../../route/seasons';
import { finaleCameraOffset } from '../../route/finale';

/** Below this distance the camera is visually at its target, so it snaps. */
const SNAP_EPSILON = 1e-3;
const SNAP_SQUARED = SNAP_EPSILON * SNAP_EPSILON;
/** The vertical field of view on a short screen, the widest view. */
export const BASE_FOV = 55;
/** A tall screen narrows the view by one degree. */
const TALL_FOV = 54;
/** The camera rides this high above the diorama. */
const CAMERA_Y = 2.55;
/** The look point on a landscape screen. */
const LANDSCAPE_LOOK_Y = 3.06;
/** The look point sits this far in front of the story plane. */
const LOOK_Z = 0.18;
/** Width of the diorama that a portrait frame must hold. */
const PORTRAIT_WALL_WIDTH = 5.1;
/**
 * Below this width-to-height ratio the frame is a phone. A phone gets the
 * top-anchored copy and its own sky; a portrait tablet keeps the landscape
 * composition, because its frame is wide enough for the sky above the copy.
 */
const PHONE_ASPECT = 0.6;

/** Camera position, parallax, pointer smoothing, and the seasonal background. */
export class CameraRig {
  readonly cameraX: ScalarUniform = createScalarUniform(0);
  readonly background = new THREE.Color(WALL_RAMP.base);
  /** Tangent of the half vertical field of view; the route uses it for the exit view. */
  halfViewTan = Math.tan(THREE.MathUtils.degToRad(BASE_FOV / 2));
  portrait = false;
  /** True for a phone held upright: the copy goes to the top and the sky moves. */
  phone = false;
  private readonly desiredPosition = new THREE.Vector3();
  private viewDistance = 8.35;
  private lookY = LANDSCAPE_LOOK_Y;
  private look = new THREE.Vector3();
  private desiredLook = new THREE.Vector3();
  private pointer = new THREE.Vector2();
  private pointerSmooth = new THREE.Vector2();

  constructor(
    private readonly camera: THREE.PerspectiveCamera,
    private readonly reduced: boolean,
  ) {}

  resize(width: number, height: number): void {
    this.portrait = width / height < 0.85;
    this.phone = width / height < PHONE_ASPECT;
    // Stage sizes the drawing buffer. The rig only keeps the projection in step.
    if (this.camera.aspect !== width / height) {
      this.camera.aspect = width / height;
      this.camera.updateProjectionMatrix();
    }
    // Short screens need a slightly wider view; both values change on resize only.
    const shortT = THREE.MathUtils.clamp((560 - height) / (560 - 360), 0, 1);
    const desiredFov = THREE.MathUtils.lerp(TALL_FOV, BASE_FOV, shortT);
    if (Math.abs(this.camera.fov - desiredFov) > 0.001) {
      this.camera.fov = desiredFov;
      this.camera.updateProjectionMatrix();
    }
    this.halfViewTan = Math.tan(THREE.MathUtils.degToRad(desiredFov / 2));
    const wallWidth = this.portrait ? PORTRAIT_WALL_WIDTH : 5.35;
    const minDistance = THREE.MathUtils.lerp(8.35, 8.65, shortT);
    this.viewDistance = Math.max(minDistance, wallWidth / (2 * this.halfViewTan * this.camera.aspect * 0.87));
    this.lookY = this.portrait ? this.portraitLookY() : LANDSCAPE_LOOK_Y;
  }

  /**
   * A portrait frame stands farther back to hold the diorama width. A level view
   * from there put the bare ground between the road and the camera inside the
   * frame, and the road left the bottom edge. Aim the bottom edge at the
   * foreground band, so the frame ends where the diorama does.
   */
  private portraitLookY(): number {
    const toBand = this.viewDistance - (FOREGROUND_Z - STORY_Z);
    const drop = Math.atan((CAMERA_Y - GROUND_TOP_Y) / toBand);
    const pitch = Math.atan(this.halfViewTan) - drop;
    return CAMERA_Y + Math.tan(pitch) * (this.viewDistance - LOOK_Z);
  }

  setPointer(x: number, y: number): void {
    this.pointer.set(x, y);
  }

  /** How far the camera still is from the frame it is easing toward. */
  distanceToTarget(): number {
    return this.camera.position.distanceTo(this.desiredPosition);
  }

  update(delta: number, immediate: boolean, distance: number, speed: number): void {
    // The story copy stays in screen space, so it does not move with the camera.
    this.pointerSmooth.lerp(this.pointer, 1 - Math.exp(-delta * 3.8));
    if (this.pointerSmooth.distanceToSquared(this.pointer) < SNAP_SQUARED) {
      this.pointerSmooth.copy(this.pointer);
    }
    const parallaxX = this.portrait || this.reduced ? 0 : 0.58;
    const parallaxY = this.portrait || this.reduced ? 0 : 0.26;
    const progress = routeProgress(distance);
    const fraction = ((progress % 1) + 1) % 1;
    const speedFactor = THREE.MathUtils.clamp(Math.abs(speed) / 2.2, 0, 1);
    const peek = this.reduced ? 0 : Math.sin(fraction * Math.PI) * speedFactor;
    const framedDistance = distance + finaleCameraOffset(distance);
    const viewDistance = this.viewDistance;

    // Close figures and distant hills move at different rates as the camera pivots.
    this.desiredPosition.set(
      framedDistance + this.pointerSmooth.x * parallaxX,
      CAMERA_Y + this.pointerSmooth.y * parallaxY + peek * 0.14,
      STORY_Z + viewDistance,
    );
    this.desiredLook.set(
      framedDistance - this.pointerSmooth.x * (parallaxX * 0.14),
      this.lookY - this.pointerSmooth.y * (parallaxY * 0.14) - peek * 0.16,
      STORY_Z + LOOK_Z + peek * 0.45,
    );

    const factor = immediate || this.reduced ? 1 : 1 - Math.exp(-delta * 4.5);
    this.camera.position.lerp(this.desiredPosition, factor);
    this.look.lerp(this.desiredLook, factor);
    // Figure controls compare the camera transform exactly. An asymptotic
    // approach would keep them writing DOM styles on a still frame,
    // so the camera lands on its target once the gap is under a pixel.
    if (this.camera.position.distanceToSquared(this.desiredPosition) < SNAP_SQUARED) {
      this.camera.position.copy(this.desiredPosition);
    }
    if (this.look.distanceToSquared(this.desiredLook) < SNAP_SQUARED) {
      this.look.copy(this.desiredLook);
    }
    this.camera.lookAt(this.look);
    this.camera.updateMatrixWorld();

    this.cameraX.value = this.camera.position.x;
    sampleRampColor(WALL_RAMP, this.camera.position.x, this.background);
  }
}
