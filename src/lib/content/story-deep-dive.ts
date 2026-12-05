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
interface StoryDeepDive {
  lead: string;
  timeline: StoryTimeline;
  passages: StoryPassage[];
  afterword: string;
  shots?: StoryShot[];
}

export const deepDives: Record<ArticleId, StoryDeepDive> = {
  trusttunnel: {
    lead: 'We promised to open-source the technology behind AdGuard VPN, and in 2026 we delivered. TrustTunnel is a modern, censorship-resistant VPN protocol.',
    timeline: { from: 'AdGuard VPN', fromLabel: 'a closed protocol', to: 'TrustTunnel', toLabel: 'open source' },
    passages: [
      {
        heading: 'Our VPN protocol, out in the open',
        body: 'TrustTunnel powers AdGuard VPN on mobile, desktop, and browser extensions. The code and the specification are public under a permissive license.',
      },
      {
        heading: 'Disguised as regular HTTPS traffic',
        body: 'TrustTunnel blends in with everyday HTTPS traffic over HTTP/2 and HTTP/3. It slips past deep-packet inspection without sacrificing connection speed.',
      },
      {
        heading: 'Open clients and self-hosting',
        body: 'Reference servers, command-line tools for Windows, macOS, and Linux, and client apps for iOS and Android let anyone run a private tunnel.',
      },
    ],
    afterword: 'The protocol is now public, auditable, and free to build on.',
  },
  quest: {
    lead: 'In 2026 we stepped into virtual reality. AdGuard brought ad blocking and VPN protection to Meta Quest 2, Pro, 3, and 3S.',
    timeline: {
      from: 'Browser extension',
      fromLabel: 'ad blocking in VR',
      to: 'Meta Quest app',
      toLabel: 'system-wide VPN protection',
    },
    passages: [
      {
        heading: 'AdGuard Browser Extension',
        body: 'AdGuard became one of the first ad-blocking extensions in Meta Quest Browser. It blocks ads, trackers, and pop-ups while you browse in VR.',
      },
      {
        heading: 'AdGuard VPN Browser Extension',
        body: 'The VPN extension secures web traffic inside Meta Quest Browser and encrypts connection data in the virtual environment.',
      },
      {
        heading: 'AdGuard VPN app on Meta Horizon Store',
        body: 'Later in the summer, a standalone VPN app brought system-level encryption to every VR app and game on Meta Quest.',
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
  'android-tv': {
    lead: 'Watching movies and shows on a smart TV should be effortless. Version 2.16.2 of AdGuard VPN for Android brought App exclusions to Android TV.',
    timeline: {
      from: '2.16.1',
      fromLabel: 'the previous Android build',
      to: '2.16.2',
      toLabel: 'App exclusions on TV',
    },
    passages: [
      {
        heading: 'Tailored streaming on the big screen',
        body: 'Pick which Android TV apps need the VPN and which do not. Route streaming apps through the tunnel and keep local apps on the home connection.',
      },
      {
        heading: 'Stronger app security',
        body: 'Integration mode now uses credential-based authentication. The local SOCKS5 proxy also requires a login and password.',
      },
    ],
    afterword: 'Set the TV exclusions once, and the VPN stays out of the way.',
  },
  accessibility: {
    lead: 'Privacy belongs to everyone. In 2026 we completed a major accessibility initiative across the AdGuard VPN desktop apps.',
    timeline: {
      from: '2.8',
      fromLabel: 'the first accessibility work',
      to: '2.10',
      toLabel: 'every screen accessible',
    },
    passages: [
      {
        heading: 'AdGuard VPN for Windows v2.10',
        body: 'The last sections, Exclusions, Statistics, and Advanced settings, now support keyboards and screen readers. Focus indicators are clear on every screen.',
      },
      {
        heading: 'AdGuard VPN for Mac v2.10',
        body: 'Apple VoiceOver now reads controls, exclusion lists, and connection metrics. You can manage locations and protect traffic without a mouse.',
      },
    ],
    afterword: 'Every key area of both desktop apps now works with assistive technology.',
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
  abds: {
    lead: 'The Ad Blocker Developer Summit returned to Copenhagen for two days of talks about ad blocking and privacy. AdGuard helped organize the event and took the stage.',
    timeline: { from: '2018', fromLabel: 'the first summit', to: '2026', toLabel: 'Copenhagen' },
    passages: [
      {
        heading: 'Natalia Sokolova, UX writer',
        body: 'Natalia spoke about ways to combat behavioral telemetry, such as keystroke timing and scrolling patterns, at the frontend application layer.',
      },
      {
        heading: 'Dmitriy Seregin and Elizaveta Egorova',
        body: 'The Filters Infra team lead and the software engineer shared AdGuard work with the ad blocking community at the summit.',
      },
      {
        heading: 'Two stages, one community',
        body: 'ABDS 2026 ran across two stages for the first time. Speakers and guests came from browsers, filter lists, and privacy research.',
      },
    ],
    afterword: 'The ad blocking community left Copenhagen with new ideas and new contacts.',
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
