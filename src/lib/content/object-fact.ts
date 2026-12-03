import { derived, writable } from 'svelte/store';
import { figureFacts } from './figure-facts.ts';
import type { Interaction } from './i18n';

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
  return {
    title: 'Did you know?',
    close: 'Close the note',
    text: figureFacts[key],
  };
}

export const objectFactCopy = derived(objectFactKey, $key => {
  return $key ? objectNoteCopy($key) : null;
});
