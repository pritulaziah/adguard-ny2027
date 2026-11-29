import { derived, writable } from 'svelte/store';
import type { ArticleId } from './articles';
import { language } from './i18n.ts';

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
export const storyProducts: Record<ArticleId, { ru: string; en: string }> = {
  'ios-pqc': { en: 'AdGuard for iOS', ru: 'AdGuard для iOS' },
  quest: { en: 'AdGuard on Meta Quest', ru: 'AdGuard на Meta Quest' },
  extension: { en: 'AdGuard Browser Extension', ru: 'Браузерное расширение AdGuard' },
  windows: { en: 'AdGuard for Windows', ru: 'AdGuard для Windows' },
  'mini-android': { en: 'AdGuard Mini for Android', ru: 'AdGuard Mini для Android' },
  home: { en: 'AdGuard Home', ru: 'AdGuard Home' },
};

const chrome = {
  en: {
    open: 'Explore the story',
    close: 'Close the story',
    read: 'Read the full release story',
  },
  ru: {
    open: 'Посмотреть историю',
    close: 'Закрыть историю',
    read: 'Читать статью о релизе целиком',
  },
};

export const storyChrome = derived(language, value => chrome[value]);
