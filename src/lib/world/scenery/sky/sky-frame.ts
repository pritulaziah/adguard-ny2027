import type * as THREE from 'three';
import type { FlightGroup } from '../../birds/flight-group.ts';

/**
 * A phone holds the story copy at the top, so the sky moves down into the free
 * band above the diorama. The number is the drop of the whole sky decor, not of
 * one cloud: the sun, the moons, the stars, and the clouds keep their spacing.
 */
export const PHONE_SKY_DROP = -3;
/** The flock rises above the low sun of a phone and clears the copy. */
export const PHONE_BIRD_LIFT = 0.9;

/**
 * The one rule of the phone frame: the sky decor drops and the flock rises.
 * A landscape frame and a portrait tablet keep both at rest, so their picture
 * does not move.
 */
export class SkyFrame {
  constructor(
    private readonly decor: THREE.Object3D,
    private readonly flock: FlightGroup,
  ) {}

  setPhone(phone: boolean): void {
    this.decor.position.y = phone ? PHONE_SKY_DROP : 0;
    this.flock.setSkyLift(phone ? PHONE_BIRD_LIFT : 0);
  }
}
