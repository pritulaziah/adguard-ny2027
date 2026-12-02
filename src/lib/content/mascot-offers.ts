import type { Interaction, MascotInteraction } from './i18n';

interface MascotOffer {
  product: string;
  code: string;
}

export const mascotOffers: Record<MascotInteraction, MascotOffer> = {
  agnar: { product: 'AdGuard', code: 'NY2026' },
  tengu: { product: 'AdGuard VPN', code: 'NYVPN2026' },
  diana: { product: 'AdGuard DNS', code: 'NYDNS2026' },
};

export function isMascotInteraction(key: Interaction): key is MascotInteraction {
  return key === 'agnar' || key === 'tengu' || key === 'diana';
}
