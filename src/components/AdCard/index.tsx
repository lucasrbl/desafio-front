import { useState } from 'react'
import imagePlaceholder from '@/assets/image-placeholder.svg'
import { CATEGORIES } from '@/constants/categories'
import type { AdsType } from '@/types/ads'
import { formatAdDate, formatPrice } from '@/utils'
import { AdDescriptionInfo } from './components/AdDescriptionInfo'

type AdCardProps = {
  ad: AdsType
}

export function AdCard({ ad }: AdCardProps) {
  const [hasImageError, setHasImageError] = useState(false)
  const imageSource = hasImageError ? imagePlaceholder : ad.imageUrl
  const categoryLabel = CATEGORIES.find((category) => category.id === ad.category)?.label
  const formattedPrice = formatPrice(ad.price)
  const formattedCreatedAt = formatAdDate(ad.createdAt)
  const locationLabel = ad.location ?? 'Local não informado'

  function handleImageError() {
    setHasImageError(true)
  }

  return (
    <article className="flex overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm sm:block">
      <div className="relative aspect-square w-32 shrink-0 sm:aspect-4/3 sm:w-full">
        <img
          src={imageSource}
          alt={ad.title}
          loading="lazy"
          onError={handleImageError}
          className="h-full w-full object-cover"
        />
        <span
          title={categoryLabel}
          className="absolute left-1.5 top-1.5 max-w-[calc(100%-0.75rem)] truncate rounded bg-white/90 px-1.5 py-0.5 text-xs font-medium sm:left-2 sm:top-2 sm:max-w-[calc(100%-1rem)] sm:px-2"
        >
          {categoryLabel}
        </span>
        <AdDescriptionInfo description={ad.description} />
      </div>
      <div className="min-w-0 flex-1 space-y-2 p-3">
        <h2 className="truncate text-sm font-medium" title={ad.title}>
          {ad.title}
        </h2>
        <p className="text-lg font-bold">{formattedPrice}</p>
        <div className="flex justify-between gap-2 text-xs text-slate-500">
          <span>{locationLabel}</span>
          <span>{formattedCreatedAt}</span>
        </div>
      </div>
    </article>
  )
}
