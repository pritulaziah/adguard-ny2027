import * as THREE from 'three';
import { seasonAt } from '../route/seasons';
import type { FlightGroup } from './flight-group';
import type { BirdPose, BirdSeason, BirdSpecies } from './types';

export interface DistantBirdSeasonOptions {
  season: BirdSeason;
  species: BirdSpecies;
  wingOffset: [number, number, number];
  dorsalTilt: number;
  centerX: number;
  flights: FlightGroup[];
  bodies: THREE.InstancedMesh;
  leftWings: THREE.InstancedMesh;
  rightWings: THREE.InstancedMesh;
}

/** One seasonal appearance of the shared flock. Only the active season advances its flight. */
export class DistantBirdSeason {
  readonly season: BirdSeason;
  readonly species: BirdSpecies;
  readonly dorsalTilt: number;
  readonly flights: FlightGroup[];
  readonly bodies: THREE.InstancedMesh;
  readonly leftWings: THREE.InstancedMesh;
  readonly rightWings: THREE.InstancedMesh;
  private readonly wingOffset: [number, number, number];
  private readonly centerX: number;
  private readonly pose: BirdPose = { x: 0, y: 0, z: 0, scale: 1, yaw: 0, pitch: 0, roll: 0, flap: 0 };
  private readonly pos = new THREE.Vector3();
  private readonly scale = new THREE.Vector3();
  private readonly unitScale = new THREE.Vector3(1, 1, 1);
  private readonly bodyEuler = new THREE.Euler(0, 0, 0, 'YZX');
  private readonly bodyQuat = new THREE.Quaternion();
  private readonly bodyMatrix = new THREE.Matrix4();
  private readonly shoulder = new THREE.Vector3();
  private readonly wingEuler = new THREE.Euler();
  private readonly wingQuat = new THREE.Quaternion();
  private readonly wingMatrix = new THREE.Matrix4();
  private readonly instanceMatrix = new THREE.Matrix4();

  constructor(options: DistantBirdSeasonOptions) {
    this.season = options.season;
    this.species = options.species;
    this.dorsalTilt = options.dorsalTilt;
    this.flights = options.flights;
    this.bodies = options.bodies;
    this.leftWings = options.leftWings;
    this.rightWings = options.rightWings;
    this.wingOffset = options.wingOffset;
    this.centerX = options.centerX;
  }

  /** Changes the visible species without resetting the shared flight or scaling the birds. */
  update(time: number, delta: number, distance: number, reduced: boolean, speed?: number, departure = 0): boolean {
    if (seasonAt(distance) !== this.season) return false;

    const [wx, wy, wz] = this.wingOffset;
    let index = 0;
    for (const flight of this.flights) {
      flight.update(delta, distance, speed, reduced, departure);
      for (const member of flight.members) {
        const pose = flight.samplePoseInto(member, time, distance, 1, reduced, this.dorsalTilt, this.pose);
        this.pos.set(pose.x - this.centerX, pose.y, pose.z);
        this.bodyEuler.set(pose.roll, pose.yaw, pose.pitch, 'YZX');
        this.bodyQuat.setFromEuler(this.bodyEuler);
        this.scale.setScalar(pose.scale);
        this.bodyMatrix.compose(this.pos, this.bodyQuat, this.scale);
        this.bodies.setMatrixAt(index, this.bodyMatrix);

        this.shoulder.set(wx, wy, -wz);
        this.wingEuler.set(pose.flap, 0, pose.flap * 0.14);
        this.wingQuat.setFromEuler(this.wingEuler);
        this.wingMatrix.compose(this.shoulder, this.wingQuat, this.unitScale);
        this.instanceMatrix.multiplyMatrices(this.bodyMatrix, this.wingMatrix);
        this.leftWings.setMatrixAt(index, this.instanceMatrix);

        this.shoulder.set(wx, wy, wz);
        this.wingEuler.set(-pose.flap, 0, pose.flap * 0.14);
        this.wingQuat.setFromEuler(this.wingEuler);
        this.wingMatrix.compose(this.shoulder, this.wingQuat, this.unitScale);
        this.instanceMatrix.multiplyMatrices(this.bodyMatrix, this.wingMatrix);
        this.rightWings.setMatrixAt(index, this.instanceMatrix);
        index++;
      }
    }

    this.bodies.instanceMatrix.needsUpdate = true;
    this.leftWings.instanceMatrix.needsUpdate = true;
    this.rightWings.instanceMatrix.needsUpdate = true;
    return true;
  }

  /** Releases instance buffers. The scene owns the shared geometry and paper material. */
  destroy(): void {
    for (const mesh of [this.bodies, this.leftWings, this.rightWings]) {
      mesh.removeFromParent();
      mesh.dispose();
    }
    this.flights.length = 0;
  }
}
