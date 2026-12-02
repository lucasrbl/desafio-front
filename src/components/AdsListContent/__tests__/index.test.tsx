import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { makeAd, makeListResponse } from '@/test/fixtures'
import { AdsListContent } from '..'

const mocks = vi.hoisted(() => ({
  onRetry: vi.fn(),
  onReset: vi.fn(),
  onPageChange: vi.fn(),
}))

const multiPagePagination = { totalItems: 24, totalPages: 3 }

describe('AdsListContent', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('shows the error state with the message, ignoring any data', () => {
    const errorMessage = 'Não foi possível atualizar os anúncios. Tente novamente.'
    const dataThatShouldBeIgnored = makeListResponse()

    render(
      <AdsListContent
        data={dataThatShouldBeIgnored}
        isFetching={false}
        errorMessage={errorMessage}
        {...mocks}
      />,
    )

    const errorAlert = screen.getByRole('alert')
    expect(errorAlert).toBeVisible()
    expect(errorAlert).toHaveTextContent(errorMessage)
  })

  it('shows the skeleton while there is no data yet', () => {
    render(<AdsListContent isFetching {...mocks} />)

    const skeleton = screen.getByTestId('skeleton-loading')

    expect(skeleton).toBeVisible()
  })

  it('shows the empty state with the search term', () => {
    const searchTerm = 'sofa'
    const expectedMessage = 'Não encontramos anúncios para "sofa".'
    const dataWithoutAds = makeListResponse([])

    render(<AdsListContent data={dataWithoutAds} isFetching={false} searchTerm={searchTerm} {...mocks} />)

    expect(screen.getByText(expectedMessage)).toBeVisible()
  })

  it('shows the ads and the pagination', () => {
    const sofaAd = makeAd({ id: 'ad-001', title: 'Sofá 3 lugares' })
    const dataWithSeveralPages = makeListResponse([sofaAd], multiPagePagination)

    render(<AdsListContent data={dataWithSeveralPages} isFetching={false} {...mocks} />)

    const sofaTitle = screen.getByRole('heading', { name: sofaAd.title })
    const pagination = screen.getByRole('navigation', { name: 'Paginação' })

    expect(sofaTitle).toBeVisible()
    expect(pagination).toBeVisible()
  })

  it('flags the list as busy while fetching a new page', () => {
    const dataFromPreviousPage = makeListResponse()

    const { container } = render(<AdsListContent data={dataFromPreviousPage} isFetching {...mocks} />)

    const listWrapper = container.firstElementChild
    expect(listWrapper).toHaveAttribute('aria-busy', 'true')
  })

  it('forwards the retry, reset and page change events', async () => {
    const errorMessage = 'Não foi possível atualizar os anúncios. Tente novamente.'
    const secondPage = 2
    const dataWithoutAds = makeListResponse([])
    const dataWithSeveralPages = makeListResponse([makeAd()], multiPagePagination)

    const { rerender } = render(<AdsListContent isFetching={false} errorMessage={errorMessage} {...mocks} />)

    const retryButton = screen.getByRole('button', { name: 'Tentar novamente' })
    await userEvent.click(retryButton)

    expect(mocks.onRetry).toHaveBeenCalledTimes(1)

    rerender(<AdsListContent data={dataWithoutAds} isFetching={false} {...mocks} />)

    const resetButton = screen.getByRole('button', { name: 'Ver todos os anúncios' })
    await userEvent.click(resetButton)

    expect(mocks.onReset).toHaveBeenCalledTimes(1)

    rerender(<AdsListContent data={dataWithSeveralPages} isFetching={false} {...mocks} />)

    const secondPageButton = screen.getByRole('button', { name: 'Página 2' })
    await userEvent.click(secondPageButton)
    
    expect(mocks.onPageChange).toHaveBeenCalledWith(secondPage)
  })
})
