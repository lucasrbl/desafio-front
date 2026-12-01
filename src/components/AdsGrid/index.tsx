import { AdCard } from '@/components/AdCard'
import type { AdsType } from '@/types/ads'

type AdsGridProps = {
  ads: AdsType[]
}

export function AdsGrid({ ads }: AdsGridProps) {
  return (
    <ul aria-label="Lista de anúncios" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {ads.map((ad) => (
        <li key={ad.id}>
          <AdCard ad={ad} />
        </li>
      ))}
    </ul>
  )
}
