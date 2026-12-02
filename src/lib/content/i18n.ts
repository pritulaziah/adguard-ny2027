export type FactInteraction =
  'deer' | 'snowman' | 'fox' | 'hedgehog' | 'bird' | 'frog' | 'cow' | 'beehive' | 'bunny' | 'squirrel' | 'cat' | 'owl';
export type MascotInteraction = 'agnar' | 'tengu' | 'diana';
export type Interaction = FactInteraction | MascotInteraction;

export interface Copy {
  title: string;
  description: string;
  scene: string;
  loading: string;
  loadError: string;
  webglError: string;
  retry: string;
  station: string;
  story: string;
  year: string;
  welcomeTitle: string;
  welcomeSummary: string;
  welcomeNote: string;
  finalTitle: string;
  finalSummary: string;
  finalNote: string;
  controls: { title: string; mouse: string; touch: string; keyboard: string; close: string };
  interactions: Record<Interaction, { label: string }>;
}

/** The interface text of the page. */
export const copy: Copy = {
  title: 'AdGuard · 2026 in Review',
  description: 'A paper journey through the AdGuard 2026 highlights.',
  scene: 'AdGuard 2026 journey through a paper world',
  loading: 'Unfolding a paper world…',
  loadError: 'The paper world could not load. Refresh the page to try again.',
  webglError: 'The 3D scene could not open. Refresh the page in a browser with WebGPU or WebGL2 support.',
  retry: 'Try again',
  station: 'New Year',
  story: 'STORY',
  year: '2026 IN REVIEW',
  welcomeTitle: 'Let’s remember\na good year',
  welcomeSummary: 'A big year. Six stories about what we achieved together.',
  welcomeNote: 'Look around — this paper world is full of life.',
  finalTitle: 'Next stop —\na new year!',
  finalSummary: 'Thank you for being with us. Here’s to more good things and fewer distractions in 2027.',
  finalNote: 'Each character has a New Year promo code for you.',
  controls: {
    title: 'How to explore',
    mouse: 'Scroll down to move forward. Scroll up to go back. A trackpad works too.',
    touch: 'Swipe up or left to move forward. Swipe down or right to go back.',
    keyboard: 'Hold → to move forward or ← to go back. Release to stop.',
    close: 'Got it',
  },
  interactions: {
    deer: { label: 'Say hello to the deer' },
    snowman: { label: 'Hear a fact about AdGuard for iOS' },
    fox: { label: 'Wake the fox' },
    hedgehog: { label: 'Say hello to the hedgehog' },
    bird: { label: 'Listen to the bird' },
    frog: { label: 'Call the frog' },
    cow: { label: 'Say hello to the cow' },
    beehive: { label: 'Look inside the beehive' },
    cat: { label: 'Call the cat' },
    bunny: { label: 'Say hello to the bunny' },
    squirrel: { label: 'Call the squirrel' },
    owl: { label: 'Say hello to the owl' },
    agnar: { label: 'Get an AdGuard promo code from Agnar' },
    tengu: { label: 'Get an AdGuard VPN promo code from Tengu' },
    diana: { label: 'Get an AdGuard DNS promo code from Diana' },
  },
};
