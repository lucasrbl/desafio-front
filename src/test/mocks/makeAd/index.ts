import type { AdsType } from '@/types/ads'

export function makeAd(overrides: Partial<AdsType> = {}): AdsType {
  return {
    id: 'ad-004',
    title: 'Bicicleta Aro 29 Shimano 21V',
    description: 'Mountain bike em alumínio, freios a disco e câmbio Shimano de 21 marchas.',
    price: 1250,
    category: 'esportes',
    imageUrl: 'https://picsum.photos/seed/ad-004/600/400',
    location: 'Belo Horizonte, MG',
    createdAt: '2026-11-14T08:00:00.000Z',
    ...overrides,
  }
}
