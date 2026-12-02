import type { AxiosError } from 'axios'
import { useState } from 'react'
import { Outlet, useSearchParams } from 'react-router-dom'
import { AdsListContent, CategoryFilter, PageHeader, SearchInput } from '@/components'
import { useListAds } from '@/hooks'
import type { AdsErrorResponseType } from '@/types/ads'

const ADS_PAGE_SIZE = 8
const DEFAULT_ERROR_MESSAGE = 'Não foi possível atualizar os anúncios. Tente novamente.'

function getErrorMessage(error: AxiosError<AdsErrorResponseType> | null): string | undefined {
  if (!error) return undefined

  const validationMessages = error.response?.data?.details?.map((detail) => detail.message)
  return validationMessages?.join(' ') || DEFAULT_ERROR_MESSAGE
}

export function AdsListPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const searchTerm = searchParams.get('q') ?? ''
  const selectedCategory = searchParams.get('category') ?? ''
  const [searchInputSeed, setSearchInputSeed] = useState({ key: 0, value: searchTerm })

  const listQuery = new URLSearchParams(searchParams)
  listQuery.set('pageSize', String(ADS_PAGE_SIZE))

  const { data: adsPage, isFetching, error, refetch } = useListAds(listQuery)
  const errorMessage = getErrorMessage(error)

  function updateSearchParams(changes: Record<string, string | undefined>) {
    setSearchParams((previousParams) => {
      const nextParams = new URLSearchParams(previousParams)

      Object.entries(changes).forEach(([param, newValue]) => {
        if (newValue) {
          nextParams.set(param, newValue)
        } else {
          nextParams.delete(param)
        }
      })

      return nextParams
    })
  }

  function handleSearch(newSearchTerm: string) {
    updateSearchParams({ q: newSearchTerm, page: undefined })
  }

  function handleCategoryChange(newCategory: string) {
    updateSearchParams({ category: newCategory, page: undefined })
  }

  function handlePageChange(newPage: number) {
    const isFirstPage = newPage <= 1
    updateSearchParams({ page: isFirstPage ? undefined : String(newPage) })
  }

  function handleRetry() {
    refetch()
  }

  function handleReset() {
    setSearchParams({})
    setSearchInputSeed((previousSeed) => ({ key: previousSeed.key + 1, value: '' }))
  }

  return (
    <>
      <PageHeader />

      <div className="mb-6 flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3">
        <SearchInput
          key={searchInputSeed.key}
          defaultValue={searchInputSeed.value}
          onSearch={handleSearch}
        />
        <CategoryFilter value={selectedCategory} onChange={handleCategoryChange} />
      </div>

      <AdsListContent
        data={adsPage}
        isFetching={isFetching}
        errorMessage={errorMessage}
        searchTerm={searchTerm}
        onRetry={handleRetry}
        onReset={handleReset}
        onPageChange={handlePageChange}
      />

      <Outlet />
    </>
  )
}
