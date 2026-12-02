import { writable } from 'svelte/store';
import type { ArticleId } from './articles';

/** The article whose story dialog is open, or null. */
export const openStoryId = writable<ArticleId | null>(null);

export function openStory(id: ArticleId): void {
  openStoryId.set(id);
}

export function closeStory(): void {
  openStoryId.set(null);
}

/** The two-digit story number, so the tenth story reads 10 and not 010. */
export function storyNumber(position: number): string {
  return String(position).padStart(2, '0');
}

/** Product name for the dialog eyebrow and the release label. */
export const storyProducts: Record<ArticleId, string> = {
  'ios-pqc': 'AdGuard for iOS',
  quest: 'AdGuard on Meta Quest',
  extension: 'AdGuard Browser Extension',
  windows: 'AdGuard for Windows',
  'mini-android': 'AdGuard Mini for Android',
  home: 'AdGuard Home',
};

export const storyChrome = {
  open: 'Explore the story',
  close: 'Close the story',
  read: 'Read the full release story',
};
