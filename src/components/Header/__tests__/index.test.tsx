import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { Header } from '..'

const adsRoute = '/anuncios'
const newAdRoute = '/anuncios/novo'

function renderHeader(route = '/') {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <Header />
    </MemoryRouter>,
  )
}

describe('Header', () => {
  it('links the brand and the navigation to the ads list', () => {
    renderHeader()

    const brandLink = screen.getByRole('link', { name: 'Mercado Local' })
    const navigationLink = screen.getByRole('link', { name: 'Anúncios' })

    expect(brandLink).toBeVisible()
    expect(brandLink).toHaveAttribute('href', adsRoute)
    expect(navigationLink).toBeVisible()
    expect(navigationLink).toHaveAttribute('href', adsRoute)
  })

  it('links the create button to the new ad page', () => {
    renderHeader()

    const createAdLink = screen.getByRole('link', { name: 'Criar anúncio' })

    expect(createAdLink).toBeVisible()
    expect(createAdLink).toHaveAttribute('href', newAdRoute)
  })

  it('keeps the ads link as the current page while the create modal is open', () => {
    const { unmount } = renderHeader(adsRoute)
    const navigationLinkOnAdsRoute = screen.getByRole('link', { name: 'Anúncios' })

    expect(navigationLinkOnAdsRoute).toHaveAttribute('aria-current', 'page')

    unmount()
    renderHeader(newAdRoute)
  
    const navigationLinkOnNewAdRoute = screen.getByRole('link', { name: 'Anúncios' })

    expect(navigationLinkOnNewAdRoute).toHaveAttribute('aria-current', 'page')
  })

  it('does not mark the ads link as the current page on other routes', () => {
    const otherRoute = '/outra-rota'

    renderHeader(otherRoute)

    const navigationLink = screen.getByRole('link', { name: 'Anúncios' })
    expect(navigationLink).not.toHaveAttribute('aria-current')
  })

  it('keeps the current list filters in the create button link', () => {
    const routeWithFilters = '/anuncios?q=sofa&category=moda'
    const expectedHref = '/anuncios/novo?q=sofa&category=moda'

    renderHeader(routeWithFilters)

    const createAdLink = screen.getByRole('link', { name: 'Criar anúncio' })
    expect(createAdLink).toHaveAttribute('href', expectedHref)
  })
})
