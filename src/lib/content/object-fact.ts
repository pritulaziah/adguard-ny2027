import { derived, writable } from 'svelte/store';
import { figureFacts } from './figure-facts.ts';
import type { Interaction } from './i18n';
import { isMascotInteraction, mascotOffers } from './mascot-offers';

export interface FactPosition {
  key: Interaction;
  x: number;
  y: number;
  width: number;
  height: number;
}

/** The figure whose note is open. Position updates do not change the key. */
export const objectFact = writable<FactPosition | null>(null);

const objectFactKey = derived(objectFact, $fact => $fact?.key ?? null);

export function objectNoteCopy(key: Interaction) {
  if (isMascotInteraction(key)) {
    const offer = mascotOffers[key];
    return {
      title: 'A New Year gift',
      close: 'Close the card',
      text: `Use this promo code for a discount on ${offer.product}.`,
      promo: {
        code: offer.code,
        copy: 'Copy code',
        copied: 'Copied!',
        error: 'Could not copy. Select the code and copy it manually.',
      },
    };
  }
  return {
    title: 'Did you know?',
    close: 'Close the note',
    text: figureFacts[key],
    promo: null,
  };
}

export const objectFactCopy = derived(objectFactKey, $key => {
  return $key ? objectNoteCopy($key) : null;
});
