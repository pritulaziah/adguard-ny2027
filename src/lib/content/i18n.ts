/** A paper figure that responds to hover, touch, or keyboard activation. */
export type Interaction =
  | 'deer'
  | 'penguin'
  | 'snowman'
  | 'fox'
  | 'hedgehog'
  | 'badger'
  | 'frog'
  | 'sheep'
  | 'stork'
  | 'bear'
  | 'rooster'
  | 'cow'
  | 'beehive'
  | 'bunny'
  | 'squirrel'
  | 'cat'
  | 'mouse'
  | 'goat'
  | 'reindeer'
  | 'owl';
/** One of the three paper figures in front of the finale tree. */
export type MascotName = 'agnar' | 'tengu' | 'diana';

export interface Copy {
  scene: string;
  loading: string;
  loadError: string;
  webglError: string;
  retry: string;
  station: string;
  welcomeTitle: string;
  welcomeSummary: string;
  welcomeNote: string;
  finalTitle: string;
  finalSummary: string;
  finalNote: string;
  interactions: Record<Interaction, { label: string }>;
}

/** The interface text of the page. */
export const copy: Copy = {
  scene: 'AdGuard 2026 journey through a paper world',
  loading: 'Unfolding a paper world…',
  loadError: 'The paper world could not load. Refresh the page to try again.',
  webglError: 'The 3D scene could not open. Refresh the page in a browser with WebGPU or WebGL2 support.',
  retry: 'Try again',
  station: 'New Year',
  welcomeTitle: 'Let’s remember\na good year',
  welcomeSummary: 'A big year. Nine stories about what we achieved together.',
  welcomeNote: 'Look around — this paper world is full of life.',
  finalTitle: 'Next stop —\na new year!',
  finalSummary: 'Thank you for being with us. Here’s to more good things and fewer distractions in 2027.',
  finalNote: 'The road ends here.',
  interactions: {
    deer: { label: 'Say hello to the deer' },
    penguin: { label: 'Say hello to the penguin' },
    snowman: { label: 'Wave to the snowman' },
    fox: { label: 'Wake the fox' },
    hedgehog: { label: 'Say hello to the hedgehog' },
    badger: { label: 'Say hello to the badger' },
    frog: { label: 'Call the frog' },
    sheep: { label: 'Say hello to the sheep' },
    stork: { label: 'Say hello to the stork' },
    bear: { label: 'Say hello to the bear' },
    rooster: { label: 'Watch the rooster' },
    cow: { label: 'Say hello to the cow' },
    beehive: { label: 'Watch the bees' },
    bunny: { label: 'Say hello to the bunny' },
    squirrel: { label: 'Call the squirrel' },
    cat: { label: 'Call the cat' },
    mouse: { label: 'Say hello to the mouse' },
    goat: { label: 'Say hello to the goat' },
    reindeer: { label: 'Say hello to the reindeer' },
    owl: { label: 'Say hello to the owl' },
  },
};
