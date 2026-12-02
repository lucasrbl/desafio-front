import { AdsGrid } from '@/components/AdsGrid'
import { AdsSkeleton } from '@/components/AdsSkeleton'
import { EmptyState } from '@/components/EmptyState'
import { ErrorState } from '@/components/ErrorState'
import { Pagination } from '@/components/Pagination'
import type { ListAdsResponseType } from '@/types/ads'

type AdsListContentProps = {
  data?: ListAdsResponseType
  isFetching: boolean
  errorMessage?: string
  searchTerm?: string
  onRetry: () => void
  onReset: () => void
  onPageChange: (page: number) => void
}

export function AdsListContent({
  data,
  isFetching,
  errorMessage,
  searchTerm,
  onRetry,
  onReset,
  onPageChange,
}: AdsListContentProps) {
  if (errorMessage) return <ErrorState message={errorMessage} onRetry={onRetry} />
  if (!data) return <AdsSkeleton />

  const hasNoAds = data.data.length === 0
  if (hasNoAds) return <EmptyState searchTerm={searchTerm} onReset={onReset} />

  const listClassName = isFetching ? 'opacity-60 transition-opacity' : undefined

  return (
    <div aria-busy={isFetching} className={listClassName}>
      <AdsGrid ads={data.data} />
      <Pagination {...data.pagination} onPageChange={onPageChange} />
    </div>
  )
}
