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

/** Product name for the release label. */
export const storyProducts: Record<ArticleId, string> = {
  trusttunnel: 'TrustTunnel',
  quest: 'AdGuard on Meta Quest',
  extension: 'AdGuard Browser Extension',
  'android-tv': 'AdGuard VPN for Android TV',
  accessibility: 'AdGuard VPN',
  windows: 'AdGuard for Windows',
  'mini-android': 'AdGuard Mini for Android',
  abds: 'Ad Blocker Developer Summit',
  home: 'AdGuard Home',
};

export const storyChrome = {
  open: 'Explore the story',
  close: 'Close the story',
  read: 'Read the full release story',
};
