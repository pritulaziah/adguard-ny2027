import * as THREE from 'three';
import { seasonCenter } from '../../route/seasons';
import type { PaperAssets } from '../../paper/paper-assets';
import type { Animator, PaperMount, PaperSurface } from '../../scene-context';
import { DistantBirdSeason } from '../../birds/distant-bird-season';
import { distantBirds } from '../../birds/distant-birds';
import type { FlightGroup } from '../../birds/flight-group';
import type { BirdSeason, BirdSpecies } from '../../birds/types';
import { buildBirdMeshes, type BirdMeshes } from './bird-shapes';
import { BIRD_SPECIES } from './bird-species';
import { SoarFlight } from '../../birds/soar-flight';
import { createBirdFlight } from './distant-birds-flights';

function makeInstanced(
  assets: PaperAssets,
  geometry: THREE.BufferGeometry,
  count: number,
  name: string,
): THREE.InstancedMesh {
  const mesh = new THREE.InstancedMesh(geometry, assets.sheet(), count);
  mesh.name = name;
  mesh.frustumCulled = false;
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  return mesh;
}

function addSeasonGroup(
  ctx: PaperSurface & PaperMount & Animator,
  id: BirdSeason,
  species: BirdSpecies,
  flight: FlightGroup,
  cache: Map<BirdSpecies, BirdMeshes>,
): DistantBirdSeason {
  const centerX = seasonCenter(id);
  const group = ctx.place(`distant-birds-${id}`, { x: centerX, z: 0, y: 0 });
  let meshes = cache.get(species);
  if (!meshes) {
    meshes = buildBirdMeshes(species);
    cache.set(species, meshes);
  }

  const prefix = `distant-birds-${id}-${species}`;
  const bodies = makeInstanced(ctx.assets, meshes.body, flight.members.length, `${prefix}-bodies`);
  const leftWings = makeInstanced(ctx.assets, meshes.leftWing, flight.members.length, `${prefix}-wings-left`);
  const rightWings = makeInstanced(ctx.assets, meshes.rightWing, flight.members.length, `${prefix}-wings-right`);
  group.add(bodies, leftWings, rightWings);
  const spec = BIRD_SPECIES[species];
  const season = new DistantBirdSeason({
    season: id,
    species,
    wingOffset: spec.wingOffset,
    dorsalTilt: spec.dorsalTilt,
    centerX,
    flights: [flight],
    bodies,
    leftWings,
    rightWings,
  });
  group.userData.distantBirds = season;
  // Every appearance can be the next one on a reverse or a large route step.
  // Inactive groups only test the season; they never advance the shared flight.
  group.userData.motionSpan = Infinity;
  group.visible = season.update(0, 1 / 60, 0, true);
  ctx.animate(group, distantBirds);
  return season;
}

/** One flock follows the van. Only its seasonal appearance changes at route borders. */
export function addDistantBirds(ctx: PaperSurface & PaperMount & Animator): {
  seasons: DistantBirdSeason[];
  flight: SoarFlight;
} {
  const flight = createBirdFlight();
  const cache = new Map<BirdSpecies, BirdMeshes>();
  const seasons: [BirdSeason, BirdSpecies][] = [
    ['winter-start', 'bullfinch'],
    ['spring', 'swallow'],
    ['summer', 'stork'],
    ['autumn', 'goose'],
    ['winter-end', 'bullfinch'],
  ];
  return { seasons: seasons.map(([id, species]) => addSeasonGroup(ctx, id, species, flight, cache)), flight };
}
