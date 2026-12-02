import type { ArticleId } from './articles';

const base = import.meta.env ? import.meta.env.BASE_URL : '';

export interface StoryShot {
  label: string;
  title: string;
  image: string;
  alt: string;
}
export interface StoryPassage {
  heading: string;
  body: string;
}
export interface StoryTimeline {
  from: string;
  fromLabel: string;
  to: string;
  toLabel: string;
}
export interface StoryDeepDive {
  lead: string;
  timeline: StoryTimeline;
  passages: StoryPassage[];
  afterword: string;
  shots?: StoryShot[];
}

export const deepDives: Record<ArticleId, StoryDeepDive> = {
  'ios-pqc': {
    lead: 'AdGuard for iOS 4.5.15 brings post-quantum cryptography to DNS and smoother rule handling in Safari.',
    timeline: { from: '4.5', fromLabel: 'the previous iOS release', to: '4.5.15', toLabel: 'post-quantum DNS' },
    passages: [
      {
        heading: 'Post-quantum DNS',
        body: 'DnsLibs 2.7 adds post-quantum cryptography to DNS over HTTPS, TLS, and QUIC. Protection turns on when you enable DNS protection and pick an AdGuard DNS server.',
      },
      {
        heading: 'Smoother Safari filtering',
        body: 'SafariConverterLib now handles complex filtering rules more efficiently. Pages come out cleaner, and tricky ads are easier to catch.',
      },
    ],
    afterword: 'DNS requests now carry encryption built for the threats of the coming years.',
  },
  quest: {
    lead: 'AdGuard arrives in Meta Quest Browser as one of the first ad blockers for VR, with support for Quest 2, Pro, 3, and 3S.',
    timeline: { from: '5.2', fromLabel: 'the browser extension', to: 'Meta Quest', toLabel: 'ad blocking in VR' },
    passages: [
      {
        heading: 'One of the first',
        body: 'AdGuard is one of the first ad-blocking extensions for Meta Quest Browser. The platform supports around 10 extensions in total.',
      },
      {
        heading: 'Four headsets',
        body: 'AdGuard works on Quest 2, Quest Pro, Quest 3, and Quest 3S. It blocks ads, trackers, pop-ups, and malicious websites.',
      },
      {
        heading: 'Extension 5.2 or newer',
        body: 'Meta Quest Browser needs AdGuard Browser Extension 5.2 or newer. After installation, the extension behaves like its Chrome version.',
      },
    ],
    afterword: 'VR browsing now gets the same clean, private web as the desktop.',
  },
  extension: {
    lead: 'AdGuard Browser Extension 5.4 makes filtering more reliable, lets you share your settings, and adds prompts that prevent mistakes.',
    timeline: { from: '5.3', fromLabel: 'the previous extension', to: '5.4', toLabel: 'shareable settings' },
    passages: [
      {
        heading: 'Independent filter updates',
        body: 'Custom filters in MV3 update separately from the extension again. Blocking stays accurate and reacts to changes faster.',
      },
      {
        heading: 'Settings as a link',
        body: 'You can share all extension settings with one link. It helps on a new device, after a reinstall, or in a support chat.',
      },
      {
        heading: 'Fewer wrong turns',
        body: 'AdGuard checks custom filter sources and pulls the domain from a full allowlist URL. Invert Allowlist now asks for confirmation.',
      },
    ],
    afterword: 'The release makes filtering steadier and setup easy to repeat on any device.',
  },
  windows: {
    lead: 'AdGuard for Windows 8.0 rebuilds the app around system-wide filtering, with new sections for app control and statistics.',
    timeline: { from: '7', fromLabel: 'the previous design', to: '8.0', toLabel: 'system-wide filtering' },
    passages: [
      {
        heading: 'Every app, filtered',
        body: 'A network driver now filters traffic from every app on the device, not only browsers. Browsers still make about 55–60% of desktop traffic.',
      },
      {
        heading: 'Apps and statistics',
        body: 'Two new sections show which apps go online and let you route their traffic through AdGuard. Statistics breaks requests down by company, app, and domain.',
      },
      {
        heading: 'A complete redesign',
        body: 'The app was rebuilt from scratch with key tools on the first screen. Advanced settings moved deeper but stay available.',
      },
    ],
    afterword: 'Protection now covers the whole computer, and the app finally looks the part.',
  },
  'mini-android': {
    lead: 'AdGuard Content Blocker becomes AdGuard Mini for Android 3.0, with device-wide DNS protection, a video browser, and statistics.',
    timeline: {
      from: 'Content Blocker',
      fromLabel: 'browser-only protection',
      to: '3.0',
      toLabel: 'protection for the device',
    },
    passages: [
      {
        heading: 'A new name, new scope',
        body: 'AdGuard Content Blocker is now AdGuard Mini for Android. Browser protection stays in Samsung Browser and Yandex Browser, with reorganized filters.',
      },
      {
        heading: 'DNS protection for the device',
        body: 'DNS protection blocks ads and trackers in apps and other browsers. It works before requests reach the phone or tablet.',
      },
      {
        heading: 'Video browser and statistics',
        body: 'Video browser opens YouTube videos without ads. Statistics shows how many DNS requests AdGuard Mini blocked and lists recent activity.',
      },
    ],
    afterword: 'A modest browser blocker grew into a lightweight version of the full AdGuard app.',
  },
  home: {
    lead: 'From the first preview in 2018 to version 1.0 in 2026 — a familiar home for your network, rebuilt for what comes next.',
    timeline: { from: '2018', fromLabel: 'the first preview', to: '2026', toLabel: 'version 1.0' },
    passages: [
      {
        heading: 'Rebuilt from the ground up',
        body: 'The interface has a new frontend, lower memory use, and a layout for phones and desktops. The sections stayed where they were.',
      },
      {
        heading: 'Three screens gain more',
        body: 'Client settings assign profiles and rules per device. The query log adds sorting and filtering, and the filters section gathers lists in one place.',
      },
      {
        heading: 'The same configuration',
        body: 'Version 1.0 keeps the configuration schema of v0.107.x. AdGuardHome.yaml and the data directory work without changes.',
      },
    ],
    afterword: 'Built with the community. Ready for the next chapter.',
    shots: [
      {
        label: '01 / BEFORE',
        title: 'The interface before 1.0',
        image: `${base}blog/home/dashboard-before.webp`,
        alt: 'AdGuard Home dashboard before version 1.0',
      },
      {
        label: '02 / AFTER',
        title: 'The interface after 1.0',
        image: `${base}blog/home/dashboard-after.webp`,
        alt: 'AdGuard Home dashboard after version 1.0',
      },
    ],
  },
};
