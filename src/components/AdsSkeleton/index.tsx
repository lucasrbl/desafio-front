type AdsSkeletonProps = {
  count?: number
}

export function AdsSkeleton({ count = 8 }: AdsSkeletonProps) {
  const cards = Array.from({ length: count }, (_, index) => index)

  return (
    <div
      data-testid="skeleton-loading"
      role="status"
      aria-label="Carregando anúncios"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
    >
      {cards.map((placeholderId) => (
        <div key={placeholderId} className="h-32 animate-pulse rounded-xl bg-slate-200 sm:h-64" />
      ))}
    </div>
  )
}
