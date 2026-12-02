import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import imagePlaceholder from '@/assets/image-placeholder.svg'
import { makeAd } from '@/test/mocks'
import { AdCard } from '..'

describe('AdCard', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 10, 16, 12, 0))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('renders the ad information', () => {
    const adCreatedTwoDaysAgo = makeAd({ createdAt: new Date(2026, 10, 14, 8, 0).toISOString() })
    const expectedPricePattern = /R\$\s?1\.250,00/
    const expectedCategoryLabel = 'Esportes'
    const expectedLocation = 'Belo Horizonte, MG'
    const expectedCreatedAtLabel = 'Há 2 dias'

    render(<AdCard ad={adCreatedTwoDaysAgo} />)

    const title = screen.getByRole('heading', { name: adCreatedTwoDaysAgo.title })
    const image = screen.getByRole('img', { name: adCreatedTwoDaysAgo.title })
    const price = screen.getByText(expectedPricePattern)
    const categoryBadge = screen.getByText(expectedCategoryLabel)
    const location = screen.getByText(expectedLocation)
    const createdAt = screen.getByText(expectedCreatedAtLabel)

    expect(title).toBeVisible()
    expect(image).toBeVisible()
    expect(image).toHaveAttribute('src', adCreatedTwoDaysAgo.imageUrl)
    expect(price).toBeVisible()
    expect(categoryBadge).toBeVisible()
    expect(location).toBeVisible()
    expect(createdAt).toBeVisible()
  })

  it('offers the description through an info icon', () => {
    const ad = makeAd()

    render(<AdCard ad={ad} />)

    const infoButton = screen.getByRole('button', { name: 'Ver descrição do anúncio' })
    expect(infoButton).toBeVisible()
  })

  it('replaces the image with a placeholder when it fails to load', () => {
    const adWithBrokenImage = makeAd({ imageUrl: 'https://broken.example/missing.png' })

    render(<AdCard ad={adWithBrokenImage} />)
    const image = screen.getByRole('img', { name: adWithBrokenImage.title })
    expect(image).toHaveAttribute('src', adWithBrokenImage.imageUrl)

    fireEvent.error(image)

    expect(image).toHaveAttribute('src', imagePlaceholder)
    expect(image).toBeVisible()
  })

  it('shows a fallback when the ad has no location', () => {
    const adWithoutLocation = makeAd({ location: null })
    const expectedFallback = 'Local não informado'

    render(<AdCard ad={adWithoutLocation} />)

    expect(screen.getByText(expectedFallback)).toBeVisible()
  })
})
