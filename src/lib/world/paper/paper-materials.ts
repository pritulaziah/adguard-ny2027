import { uniform } from 'three/tsl';

/** A uniform that one object animates on its own. */
export function createScalarUniform(initial = 0) {
  return uniform(initial);
}

export type ScalarUniform = ReturnType<typeof createScalarUniform>;
