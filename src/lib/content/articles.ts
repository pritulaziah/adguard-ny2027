const base = import.meta.env ? import.meta.env.BASE_URL : '';

/**
 * The nine story ids in route order. A misspelled lookup key fails at build
 * time. The welcome card is stop 0; these stories fill stops 1 to 9.
 */
export type ArticleId =
  'trusttunnel' | 'quest' | 'extension' | 'android-tv' | 'accessibility' | 'windows' | 'mini-android' | 'abds' | 'home';

interface Article {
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
  /** The full English blog address. Stories live on adguard.com or adguard-vpn.com. */
  link: string;
  color: string;
  stat: string;
  image: string;
  copy: StoryCopy;
}

// Temporary covers: the final art arrives later. Every path points at a real file.
const stories: Story[] = [
  {
    id: 'trusttunnel',
    link: 'https://adguard-vpn.com/en/blog/adguard-vpn-protocol-goes-open-source-meet-trusttunnel.html',
    color: '#526c84',
    stat: 'Open source',
    image: `${base}blog/ios-pqc.webp`,
    copy: {
      station: 'Protocol',
      title: 'TrustTunnel goes open-source',
      summary: 'We delivered on our promise and made the protocol behind AdGuard VPN fully open source as TrustTunnel.',
      statLabel: 'the VPN protocol, open source',
      facts: ['Censorship-resistant VPN protocol', 'Open clients and self-hosting'],
      hiddenFact: 'TrustTunnel blends in with regular HTTPS traffic over HTTP/2 and HTTP/3.',
      imageAlt: 'TrustTunnel illustration',
    },
  },
  {
    id: 'quest',
    link: 'https://adguard.com/en/blog/adguard-adblocker-vr-meta-quest.html',
    color: '#876447',
    stat: 'Meta Quest',
    image: `${base}blog/quest.webp`,
    copy: {
      station: 'Virtual',
      title: 'AdGuard and AdGuard VPN on Meta Quest',
      summary:
        'From browser extensions to a dedicated VPN app — Meta Quest now gets both web and system-wide VR protection.',
      statLabel: 'ad blocking and VPN in VR',
      facts: ['Extensions for Meta Quest Browser', 'A standalone VPN app on Meta Horizon Store'],
      hiddenFact: 'The AdGuard VPN app for Meta Quest arrived on July 30, 2026.',
      imageAlt: 'AdGuard on Meta Quest illustration',
    },
  },
  {
    id: 'extension',
    link: 'https://adguard.com/en/blog/adguard-browser-extension-v5-4.html',
    color: '#56744e',
    stat: '5.4',
    image: `${base}blog/extension.webp`,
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
    id: 'android-tv',
    link: 'https://adguard-vpn.com/en/blog/adguard-vpn-for-android-v2-16-2.html',
    color: '#876447',
    stat: '2.16.2',
    image: `${base}blog/ios-pqc.webp`,
    copy: {
      station: 'TV',
      title: 'App exclusions on Android TV',
      summary:
        'AdGuard VPN for Android v2.16.2 brought App exclusions to the big screen, giving you full control over TV app traffic.',
      statLabel: 'App exclusions for Android TV',
      facts: ['Choose which TV apps use the VPN', 'Stronger SOCKS5 proxy security'],
      hiddenFact: 'The update protects the local SOCKS5 proxy with a login and password.',
      imageAlt: 'AdGuard VPN for Android TV illustration',
    },
  },
  {
    id: 'accessibility',
    link: 'https://adguard-vpn.com/en/blog/adguard-vpn-for-windows-v2-10.html',
    color: '#5d7085',
    stat: '2.10',
    image: `${base}blog/extension.webp`,
    copy: {
      station: 'Access',
      title: 'Accessibility for desktop VPN apps',
      summary:
        'AdGuard VPN v2.10 for Windows and Mac brought full keyboard navigation and screen reader support to every screen.',
      statLabel: 'full keyboard and screen reader access',
      facts: ['Keyboard navigation across the app', 'Screen reader and VoiceOver support'],
      hiddenFact: 'The accessibility work began in AdGuard VPN v2.8.',
      imageAlt: 'AdGuard VPN accessibility illustration',
    },
  },
  {
    id: 'windows',
    link: 'https://adguard.com/en/blog/adguard-for-windows-v8-0.html',
    color: '#43745b',
    stat: '8.0',
    image: `${base}blog/windows.webp`,
    copy: {
      station: 'Windows',
      title: 'AdGuard for Windows v8.0',
      summary:
        'A milestone release with a brand-new interface, truly system-wide filtering, and granular control over app traffic.',
      statLabel: 'a redesigned Windows app',
      facts: ['A completely new interface', 'System-wide filtering and app control'],
      hiddenFact: 'Version 8.0 filters traffic from every app on the computer.',
      imageAlt: 'AdGuard for Windows illustration',
    },
  },
  {
    id: 'mini-android',
    link: 'https://adguard.com/en/blog/adguard-mini-v3-0-for-android.html',
    color: '#56744e',
    stat: '3.0',
    image: `${base}blog/mini-android.webp`,
    copy: {
      station: 'Mobile',
      title: 'AdGuard Mini for Android v3.0',
      summary:
        'AdGuard Content Blocker evolved into AdGuard Mini for Android, adding system-wide DNS protection and an ad-free video player.',
      statLabel: 'AdGuard Mini for Android',
      facts: ['Device-wide DNS protection', 'Video browser and statistics'],
      hiddenFact: 'AdGuard Mini for Android is available on Google Play.',
      imageAlt: 'AdGuard Mini for Android',
    },
  },
  {
    id: 'abds',
    link: 'https://adguard.com/en/blog/ad-blocker-dev-summit-is-back-for-2026.html',
    color: '#876447',
    stat: 'ABDS',
    image: `${base}blog/quest.webp`,
    copy: {
      station: 'Summit',
      title: 'Ad Blocker Developer Summit 2026',
      summary:
        'For the ninth year, ABDS brought ad blocker developers and privacy advocates together. This time the summit took place in Copenhagen.',
      statLabel: 'the ad blocking community in Copenhagen',
      facts: ['Copenhagen, November 3–4', 'AdGuard talks on telemetry and filters'],
      hiddenFact: 'ABDS 2026 ran across two stages for the first time.',
      imageAlt: 'Ad Blocker Developer Summit illustration',
    },
  },
  {
    id: 'home',
    link: 'https://adguard.com/en/blog/adguard-home-v-1-0.html',
    color: '#43745b',
    stat: '1.0',
    image: `${base}blog/home.webp`,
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
    link: story.link,
  };
}

/** The nine stories in route order. */
export const articles: Article[] = stories.map(toArticle);
