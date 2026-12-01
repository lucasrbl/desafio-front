import { CATEGORIES } from '@/constants/categories'
import type { AdsType } from '@/types/ads'
import { formatAdDate, formatPrice } from '@/utils'

type AdCardProps = {
  ad: AdsType
}

export function AdCard({ ad }: AdCardProps) {
  const categoryLabel = CATEGORIES.find((category) => category.id === ad.category)?.label
  const formattedPrice = formatPrice(ad.price)
  const formattedCreatedAt = formatAdDate(ad.createdAt)
  const locationLabel = ad.location ?? 'Local não informado'

  return (
    <article className="flex overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm sm:block">
      <div className="relative aspect-square w-32 shrink-0 sm:aspect-4/3 sm:w-full">
        <img
          src={ad.imageUrl}
          alt={ad.title}
          loading="lazy"
          className="h-full w-full object-cover"
        />
        <span
          title={categoryLabel}
          className="absolute left-1.5 top-1.5 max-w-[calc(100%-0.75rem)] truncate rounded bg-white/90 px-1.5 py-0.5 text-xs font-medium sm:left-2 sm:top-2 sm:max-w-[calc(100%-1rem)] sm:px-2"
        >
          {categoryLabel}
        </span>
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
