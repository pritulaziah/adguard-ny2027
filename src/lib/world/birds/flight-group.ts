import * as THREE from 'three';
import { Wingbeat } from './wingbeat';
import type { BirdPose, DistantBirdMember, FlightRuntime, WingState } from './types';

/** The deeper bird plane needs twice the van offset to clear the finale frame. */
const FINALE_FLIGHT_GAIN = 2;

/** Owns the continuous flight clock, scroll response, and finale departure. */
export abstract class FlightGroup {
  readonly runtime: FlightRuntime = {
    scrollVel: 0,
    surge: 0,
    beatClock: 0,
    orbitAngle: 0,
    focusVx: 0,
    yawRate: 0,
    escapeX: 0,
    escapeVx: 0,
  };
  protected readonly wingbeat = new Wingbeat();
  private readonly wing: WingState = { flap: 0, lift: 0 };
  private lift = 0;

  protected constructor(readonly members: DistantBirdMember[]) {}

  /** How far a tall frame raises the whole flock. The orbit keeps its shape. */
  get skyLift(): number {
    return this.lift;
  }

  setSkyLift(y: number): void {
    this.lift = y;
  }

  /** Advances once per frame, even when the visible seasonal species changes. */
  update(delta: number, distance: number, speed: number | undefined, reduced: boolean, departure = 0): void {
    const runtime = this.runtime;
    const dt = THREE.MathUtils.clamp(delta, 1 / 120, 0.1);
    const escape = Math.max(0, departure) * FINALE_FLIGHT_GAIN;
    runtime.escapeVx = reduced ? 0 : Math.max(0, escape - runtime.escapeX) / dt;
    runtime.escapeX = escape;
    const rawSpeed =
      speed !== undefined ? speed : runtime.lastDistance === undefined ? 0 : (distance - runtime.lastDistance) / dt;
    const clampedSpeed = THREE.MathUtils.clamp(rawSpeed, -14, 14);
    runtime.lastDistance = distance;
    runtime.focusVx = reduced ? 0 : clampedSpeed;

    if (reduced) {
      runtime.scrollVel = 0;
      runtime.surge = 0;
      runtime.yawRate = 0;
      return;
    }

    const velRate = Math.abs(clampedSpeed) > Math.abs(runtime.scrollVel) ? 6.5 : 3.2;
    runtime.scrollVel += (clampedSpeed - runtime.scrollVel) * (1 - Math.exp(-dt * velRate));
    const targetSurge = THREE.MathUtils.clamp((Math.abs(clampedSpeed) - 0.12) / 3.0, 0, 1);
    const surgeRate = targetSurge > runtime.surge ? 6.0 : 2.2;
    runtime.surge += (targetSurge - runtime.surge) * (1 - Math.exp(-dt * surgeRate));
    runtime.beatClock += dt * (1 + runtime.surge * 1.45);
    this.advance(dt);
  }

  /** Allocates a pose. The frame loop uses samplePoseInto instead. */
  samplePose(
    member: DistantBirdMember,
    time: number,
    distance: number,
    seasonFade: number,
    reduced: boolean,
    dorsalTilt = 0.34,
  ): BirdPose {
    return this.samplePoseInto(member, time, distance, seasonFade, reduced, dorsalTilt, {
      x: 0,
      y: 0,
      z: 0,
      scale: 1,
      yaw: 0,
      pitch: 0,
      roll: 0,
      flap: 0,
    });
  }

  /** Writes a pose without a frame allocation. */
  abstract samplePoseInto(
    member: DistantBirdMember,
    time: number,
    distance: number,
    seasonFade: number,
    reduced: boolean,
    dorsalTilt: number,
    out: BirdPose,
  ): BirdPose;

  protected abstract advance(dt: number): void;

  protected wings(member: DistantBirdMember, clock: number, reduced: boolean, surge: number): WingState {
    return this.wingbeat.sampleInto(member, clock, reduced, surge, this.wing);
  }

  protected angleDelta(from: number, to: number): number {
    return Math.atan2(Math.sin(to - from), Math.cos(to - from));
  }
}
