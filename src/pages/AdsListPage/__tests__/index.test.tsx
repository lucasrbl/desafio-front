import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes, useLocation } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  apiValidationDetails,
  makeAd,
  makeInternalError,
  makeListResponse,
  makeNetworkError,
  makeNotFoundError,
  makeValidationError,
} from '@/test/mocks'
import { renderWithProviders } from '@/test/setup'
import { AdsListPage } from '..'

const { listAdsMock } = vi.hoisted(() => ({
  listAdsMock: vi.fn(),
}))

vi.mock('@/services/listAds', () => ({ listAds: listAdsMock }))

const bikeAd = makeAd()
const defaultResponse = makeListResponse([bikeAd])
const defaultErrorMessage = 'Não foi possível atualizar os anúncios. Tente novamente.'
const multiPagePagination = { totalItems: 24, totalPages: 3 }

function LocationSearch() {
  return <p data-testid="location-search">{useLocation().search}</p>
}

function renderPage(route = '/anuncios') {
  return renderWithProviders(
    <>
      <Routes>
        <Route path="/anuncios" element={<AdsListPage />}>
          <Route path="novo" element={<p>Conteúdo da rota filha</p>} />
        </Route>
      </Routes>
      <LocationSearch />
    </>,
    { route },
  )
}

function getParamsSentToService() {
  const lastCallParams = listAdsMock.mock.lastCall?.[0] ?? []
  return Object.fromEntries(lastCallParams)
}

describe('AdsListPage', () => {
  beforeEach(() => {
    listAdsMock.mockReset()
    listAdsMock.mockReturnValue(defaultResponse)
  })

  it('requests the first page with the default page size and renders the ads', async () => {
    const sofaAd = makeAd({ id: 'ad-001', title: 'Sofá 3 lugares' })
    const notebookAd = makeAd({ id: 'ad-002', title: 'Notebook 15 polegadas' })
    const expectedParams = { pageSize: '8' }
    listAdsMock.mockReturnValue(makeListResponse([sofaAd, notebookAd]))

    renderPage()

    const sofaTitle = await screen.findByRole('heading', { name: sofaAd.title })
    const notebookTitle = screen.getByRole('heading', { name: notebookAd.title })

    expect(sofaTitle).toBeVisible()
    expect(notebookTitle).toBeVisible()
    expect(getParamsSentToService()).toEqual(expectedParams)
  })

  it('renders the nested route over the list, keeping the list and its filters', async () => {
    const nestedRoute = '/anuncios/novo?q=sofa'
    const nestedContent = 'Conteúdo da rota filha'

    renderPage(nestedRoute)

    const bikeTitle = await screen.findByRole('heading', { name: bikeAd.title })
    const nestedRouteContent = screen.getByText(nestedContent)
    expect(bikeTitle).toBeVisible()
    expect(nestedRouteContent).toBeVisible()
    expect(getParamsSentToService()).toMatchObject({ q: 'sofa' })
  })

  it('shows the skeleton while the request is pending', () => {
    listAdsMock.mockReturnValue(new Promise(() => {}))

    renderPage()

    const skeleton = screen.getByTestId('skeleton-loading')
    expect(skeleton).toBeVisible()
  })

  it('sends the filters present in the URL to the hook and reflects them in the controls', async () => {
    const urlWithFilters = '/anuncios?q=sofa&category=moda&page=2'
    const expectedParams = { q: 'sofa', category: 'moda', page: '2', pageSize: '8' }

    renderPage(urlWithFilters)

    await screen.findByRole('heading', { name: bikeAd.title })
    const searchInput = screen.getByRole('searchbox', { name: 'Buscar anúncios' })
    const selectedCategoryOption = screen.getByRole('button', { name: 'Moda' })

    expect(getParamsSentToService()).toEqual(expectedParams)
    expect(searchInput).toHaveValue('sofa')
    expect(selectedCategoryOption).toHaveAttribute('aria-pressed', 'true')
  })

  it('searches after typing and goes back to the first page', async () => {
    const urlOnSecondPage = '/anuncios?page=2'
    const typedSearchTerm = 'bike'
    const expectedParams = { q: typedSearchTerm, pageSize: '8' }
    const debounceTimeout = { timeout: 2000 }
    renderPage(urlOnSecondPage)
    await screen.findByRole('heading', { name: bikeAd.title })
    const searchInput = screen.getByRole('searchbox', { name: 'Buscar anúncios' })

    await userEvent.type(searchInput, typedSearchTerm)

    await waitFor(() => expect(getParamsSentToService()).toEqual(expectedParams), debounceTimeout)
    const locationSearch = screen.getByTestId('location-search')
    expect(locationSearch).toHaveTextContent('?q=bike')
  })

  it('filters by category and goes back to the first page', async () => {
    const urlOnSecondPage = '/anuncios?page=2'
    const chosenCategoryId = 'esportes'
    const expectedParams = { category: chosenCategoryId, pageSize: '8' }
    renderPage(urlOnSecondPage)
    await screen.findByRole('heading', { name: bikeAd.title })
    const sportsOption = screen.getByRole('button', { name: 'Esportes' })

    await userEvent.click(sportsOption)

    await waitFor(() => expect(getParamsSentToService()).toEqual(expectedParams))
  })

  it('changes the page through the pagination', async () => {
    const expectedParams = { page: '2', pageSize: '8' }
    listAdsMock.mockReturnValue(makeListResponse([bikeAd], multiPagePagination))
    renderPage()
    await screen.findByRole('navigation', { name: 'Paginação' })
    const secondPageButton = screen.getByRole('button', { name: 'Página 2' })

    await userEvent.click(secondPageButton)

    await waitFor(() => expect(getParamsSentToService()).toEqual(expectedParams))
  })

  it('removes the page param when going back to the first page', async () => {
    const urlOnSecondPage = '/anuncios?page=2'
    const expectedParams = { pageSize: '8' }
    listAdsMock.mockReturnValue(
      makeListResponse([bikeAd], { page: 2, ...multiPagePagination }),
    )
    renderPage(urlOnSecondPage)
    await screen.findByRole('navigation', { name: 'Paginação' })
    const previousButton = screen.getByRole('button', { name: 'Anterior' })

    await userEvent.click(previousButton)

    await waitFor(() => expect(getParamsSentToService()).toEqual(expectedParams))
    const locationSearch = screen.getByTestId('location-search')
    expect(locationSearch).toBeEmptyDOMElement()
  })

  it('shows an error and fetches again when retrying after a network failure', async () => {
    const expectedFetchCount = 2
    listAdsMock.mockImplementationOnce(() => {
      throw makeNetworkError()
    })

    renderPage()

    const errorAlert = await screen.findByRole('alert')
    expect(errorAlert).toBeVisible()
    expect(errorAlert).toHaveTextContent(defaultErrorMessage)

    const retryButton = screen.getByRole('button', { name: 'Tentar novamente' })
    await userEvent.click(retryButton)

    const bikeTitle = await screen.findByRole('heading', { name: bikeAd.title })
    expect(bikeTitle).toBeVisible()
    expect(listAdsMock).toHaveBeenCalledTimes(expectedFetchCount)
  })

  it.each([
    ['404 not_found', makeNotFoundError],
    ['500 internal_error', makeInternalError],
  ])('shows the default error message when the API answers %s', async (_description, makeError) => {
    listAdsMock.mockImplementation(() => {
      throw makeError()
    })

    renderPage()

    const errorAlert = await screen.findByRole('alert')
    expect(errorAlert).toBeVisible()
    expect(errorAlert).toHaveTextContent(defaultErrorMessage)
  })

  it('shows the validation messages returned by the API', async () => {
    const invalidPageUrl = '/anuncios?page=abc'
    const validationMessage = apiValidationDetails.invalidPage.message
    listAdsMock.mockImplementation(() => {
      throw makeValidationError([apiValidationDetails.invalidPage])
    })

    renderPage(invalidPageUrl)

    const errorAlert = await screen.findByRole('alert')
    expect(errorAlert).toBeVisible()
    expect(errorAlert).toHaveTextContent(validationMessage)
  })

  it('shows every validation message when more than one parameter is invalid', async () => {
    const invalidParamsUrl = '/anuncios?page=0&pageSize=100'
    const expectedMessages = [
      apiValidationDetails.invalidPage.message,
      apiValidationDetails.pageSizeTooBig.message,
    ]
    listAdsMock.mockImplementation(() => {
      throw makeValidationError([apiValidationDetails.invalidPage, apiValidationDetails.pageSizeTooBig])
    })

    renderPage(invalidParamsUrl)

    const errorAlert = await screen.findByRole('alert')
    expect(errorAlert).toBeVisible()
    expectedMessages.forEach((message) => expect(errorAlert).toHaveTextContent(message))
  })

  it('shows the empty state and clears every filter when resetting', async () => {
    const urlWithFilters = '/anuncios?q=carrera&category=moda'
    const expectedEmptyMessage = 'Não encontramos anúncios para "carrera".'
    const expectedParamsAfterReset = { pageSize: '8' }
    listAdsMock.mockReturnValue(makeListResponse([]))
    renderPage(urlWithFilters)

    const emptyMessage = await screen.findByText(expectedEmptyMessage)
    expect(emptyMessage).toBeVisible()

    const resetButton = screen.getByRole('button', { name: 'Ver todos os anúncios' })
    await userEvent.click(resetButton)

    await waitFor(() => expect(getParamsSentToService()).toEqual(expectedParamsAfterReset))
    const searchInput = screen.getByRole('searchbox', { name: 'Buscar anúncios' })
    const allCategoriesOption = screen.getByRole('button', { name: 'Todas' })
    expect(searchInput).toHaveValue('')
    expect(allCategoriesOption).toHaveAttribute('aria-pressed', 'true')
  })
})
