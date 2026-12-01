import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { AdsSkeleton } from '..'

describe('AdsSkeleton', () => {
  it('announces the loading state', () => {
    const loadingIndicatorName = 'Carregando anúncios'

    render(<AdsSkeleton />)

    const skeleton = screen.getByTestId('skeleton-loading')

    expect(skeleton).toBeVisible()
    expect(skeleton).toHaveAttribute('role', 'status')
    expect(skeleton).toHaveAccessibleName(loadingIndicatorName)
  })

  it('renders 8 placeholder cards by default', () => {
    const defaultCardsCount = 8

    render(<AdsSkeleton />)

    const skeleton = screen.getByTestId('skeleton-loading')
    expect(skeleton.children).toHaveLength(defaultCardsCount)
  })

  it('renders the requested number of placeholder cards', () => {
    const placeholderCardsCount = 3

    render(<AdsSkeleton count={placeholderCardsCount} />)

    const skeleton = screen.getByTestId('skeleton-loading')
    expect(skeleton.children).toHaveLength(placeholderCardsCount)
  })
})
