import { SoarFlight } from '../../birds/soar-flight';

/** All seasonal appearances share these members and this continuous flight. */
export function createBirdFlight(): SoarFlight {
  const members = [
    { dx: 0, dy: 0, dz: 0.05, size: 0.44, wingCycle: 7.2, beatDuration: 0.44, beatAmplitude: 0.48, wingPhase: 0.4 },
    {
      dx: -0.95,
      dy: 0.28,
      dz: -0.16,
      size: 0.4,
      wingCycle: 7.8,
      beatDuration: 0.46,
      beatAmplitude: 0.46,
      wingPhase: 3.1,
    },
    {
      dx: 0.82,
      dy: -0.22,
      dz: 0.14,
      size: 0.41,
      wingCycle: 6.8,
      beatDuration: 0.43,
      beatAmplitude: 0.48,
      wingPhase: 5.5,
    },
  ].map((member, index) => ({
    ...member,
    beats: 2,
    glideAngle: 0.08,
    driftX: 0.12,
    driftY: 0.08,
    driftSeed: 1.7 + index * 2.17,
  }));
  return new SoarFlight(
    {
      baseY: 6.0,
      baseZ: -6.85,
      radiusX: 2.6,
      radiusY: 0.24,
      radiusZ: 0.62,
      orbitPeriod: 34,
      orbitPhase: 0.25,
      scrollOrbitGain: 0.2,
      direction: 1,
    },
    members,
  );
}
