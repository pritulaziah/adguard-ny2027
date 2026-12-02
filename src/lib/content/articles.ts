const base = import.meta.env ? import.meta.env.BASE_URL : '';

/** The six story ids in route order. A misspelled lookup key fails at build time. */
export type ArticleId = 'ios-pqc' | 'quest' | 'extension' | 'windows' | 'mini-android' | 'home';

export interface Article {
  id: ArticleId;
  title: string;
  summary: string;
  stat: string;
  statLabel: string;
  facts: string[];
  hiddenFact: string;
  image: string;
  imageAlt: string;
  link: string;
  station: string;
  color: string;
}

/** The text of one story; everything else is shared. */
interface StoryCopy {
  station: string;
  title: string;
  summary: string;
  statLabel: string;
  facts: string[];
  hiddenFact: string;
  imageAlt: string;
}

interface Story {
  id: ArticleId;
  /** Blog address without the language segment. */
  slug: string;
  color: string;
  stat: string;
  image: string;
  copy: StoryCopy;
}

const stories: Story[] = [
  {
    id: 'ios-pqc',
    slug: 'adguard-for-ios-v4-5-15',
    color: '#526c84',
    stat: '4.5.15',
    image: `${base}blog/ios-pqc.webp`,
    copy: {
      station: 'Secure',
      title: 'iOS v4.5.15: post-quantum',
      summary: 'AdGuard for iOS 4.5.15 adds post-quantum cryptography to DNS and updates SafariConverterLib.',
      statLabel: 'post-quantum DNS protection',
      facts: ['Post-quantum cryptography in DNS', 'Updated SafariConverterLib'],
      hiddenFact: 'Version 4.5.15 updates both DNS protection and SafariConverterLib.',
      imageAlt: 'AdGuard for iOS illustration',
    },
  },
  {
    id: 'quest',
    slug: 'adguard-adblocker-vr-meta-quest',
    color: '#876447',
    stat: 'Meta Quest',
    image: `${base}blog/quest.webp`,
    copy: {
      station: 'Virtual',
      title: 'AdGuard on Meta Quest',
      summary:
        'AdGuard comes to Meta Quest as one of the first ad-blocking browser extensions for the Meta Quest Browser.',
      statLabel: 'ad blocking on Meta Quest',
      facts: ['One of the first ad-blocking extensions for Meta Quest Browser', 'A browser extension for Meta Quest'],
      hiddenFact: 'The extension is one of the first ad blockers built for the Meta Quest Browser.',
      imageAlt: 'AdGuard on Meta Quest illustration',
    },
  },
  {
    id: 'extension',
    slug: 'adguard-browser-extension-v5-4',
    color: '#56744e',
    stat: '5.4',
    image: `${base}blog/extension.jpg`,
    copy: {
      station: 'Browser',
      title: 'Browser Extension v5.4',
      summary:
        'AdGuard Browser Extension 5.4 makes filtering more reliable and predictable, adds shareable settings, and clears up the interface.',
      statLabel: 'steadier filtering and shared settings',
      facts: ['More reliable and predictable filtering', 'Shareable settings and a clearer interface'],
      hiddenFact: 'Version 5.4 lets you share your settings.',
      imageAlt: 'AdGuard Browser Extension illustration',
    },
  },
  {
    id: 'windows',
    slug: 'adguard-for-windows-v8-0',
    color: '#43745b',
    stat: '8.0',
    image: `${base}blog/windows.webp`,
    copy: {
      station: 'Windows',
      title: 'Windows v8.0',
      summary:
        'AdGuard for Windows 8.0 brings a full redesign, system-wide network filtering, and control over app traffic and tracking.',
      statLabel: 'a redesigned Windows app',
      facts: ['Full redesign', 'System-wide filtering and control over app traffic'],
      hiddenFact: 'Version 8.0 filters traffic across the whole system.',
      imageAlt: 'AdGuard for Windows illustration',
    },
  },
  {
    id: 'mini-android',
    slug: 'adguard-mini-v3-0-for-android',
    color: '#56744e',
    stat: '3.0',
    image: `${base}blog/mini-android.webp`,
    copy: {
      station: 'Mobile',
      title: 'Beyond the browser',
      summary:
        'AdGuard Content Blocker became AdGuard Mini for Android. Version 3.0 takes protection beyond browser tabs.',
      statLabel: 'AdGuard Mini for Android',
      facts: ['Device-wide DNS protection', 'Video browser and statistics'],
      hiddenFact: 'AdGuard Mini is available on Google Play.',
      imageAlt: 'AdGuard Mini for Android',
    },
  },
  {
    id: 'home',
    slug: 'adguard-home-v-1-0',
    color: '#43745b',
    stat: '1.0',
    image: `${base}blog/home.jpg`,
    copy: {
      station: 'Home',
      title: 'AdGuard Home 1.0',
      summary:
        'A big step for your home network: a stable release, a refreshed interface, and control over protection for every device.',
      statLabel: 'the first stable release',
      facts: ['Refreshed interface', 'New version numbering'],
      hiddenFact: 'AdGuard Home began as a prototype in 2018.',
      imageAlt: 'AdGuard Home illustration',
    },
  },
];

function toArticle(story: Story): Article {
  const copy = story.copy;
  return {
    id: story.id,
    station: copy.station,
    color: story.color,
    title: copy.title,
    summary: copy.summary,
    stat: story.stat,
    statLabel: copy.statLabel,
    facts: copy.facts,
    hiddenFact: copy.hiddenFact,
    image: story.image,
    imageAlt: copy.imageAlt,
    link: `https://adguard.com/en/blog/${story.slug}.html`,
  };
}

/** The six stories in route order. */
export const articles: Article[] = stories.map(toArticle);
