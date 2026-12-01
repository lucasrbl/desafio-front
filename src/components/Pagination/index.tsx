import type { AdsPaginationType } from '@/types/ads'

type PaginationProps = AdsPaginationType & {
  onPageChange: (page: number) => void
}

const MAX_PAGE_BUTTONS = 5
const BUTTON_BASE_CLASS = 'rounded-lg border px-3 py-1 text-sm disabled:opacity-40'
const BUTTON_IDLE_CLASS = 'border-slate-300 bg-white'
const BUTTON_CURRENT_CLASS = 'border-blue-600 bg-blue-600 text-white'

function getVisiblePages(currentPage: number, totalPages: number): number[] {
  const firstVisiblePage = Math.max(
    1,
    Math.min(currentPage - 2, totalPages - MAX_PAGE_BUTTONS + 1),
  )
  const lastVisiblePage = Math.min(totalPages, firstVisiblePage + MAX_PAGE_BUTTONS - 1)
  const visiblePagesCount = lastVisiblePage - firstVisiblePage + 1

  return Array.from({ length: visiblePagesCount }, (_, index) => firstVisiblePage + index)
}

function getButtonClassName(isCurrent = false) {
  const stateClass = isCurrent ? BUTTON_CURRENT_CLASS : BUTTON_IDLE_CLASS
  return `${BUTTON_BASE_CLASS} ${stateClass}`
}

export function Pagination({ page, pageSize, totalItems, totalPages, onPageChange }: PaginationProps) {
  if (totalItems === 0) return null

  const isFirstPage = page <= 1
  const isLastPage = page >= totalPages
  const firstItemNumber = (page - 1) * pageSize + 1
  const lastItemNumber = Math.min(page * pageSize, totalItems)
  const visiblePages = getVisiblePages(page, totalPages)

  function handlePreviousPage() {
    onPageChange(page - 1)
  }

  function handleNextPage() {
    onPageChange(page + 1)
  }

  return (
    <nav
      aria-label="Paginação"
      className="mt-6 flex flex-col items-center justify-between gap-3 sm:flex-row"
    >
      <p className="text-sm text-slate-500">
        Mostrando {firstItemNumber} a {lastItemNumber} de {totalItems} anúncios
      </p>
      <div className="flex gap-1">
        <button className={getButtonClassName()} disabled={isFirstPage} onClick={handlePreviousPage}>
          Anterior
        </button>
        {visiblePages.map((pageNumber) => (
          <button
            key={pageNumber}
            aria-label={`Página ${pageNumber}`}
            aria-current={pageNumber === page ? 'page' : undefined}
            className={getButtonClassName(pageNumber === page)}
            onClick={() => onPageChange(pageNumber)}
          >
            {pageNumber}
          </button>
        ))}
        <button className={getButtonClassName()} disabled={isLastPage} onClick={handleNextPage}>
          Próxima
        </button>
      </div>
    </nav>
  )
}
