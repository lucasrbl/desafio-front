import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { EmptyState } from '..'

const mocks = vi.hoisted(() => ({
  onReset: vi.fn(),
}))

describe('EmptyState', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('mentions the search term when there is one', () => {
    const searchTerm = 'carrera analógica'
    const expectedMessage = 'Não encontramos anúncios para "carrera analógica".'

    render(<EmptyState searchTerm={searchTerm} onReset={mocks.onReset} />)

    expect(screen.getByText(expectedMessage)).toBeVisible()
  })

  it('shows a generic message without a search term', () => {
    const expectedMessage = 'Nenhum anúncio encontrado com os filtros selecionados.'

    render(<EmptyState onReset={mocks.onReset} />)

    expect(screen.getByText(expectedMessage)).toBeVisible()
  })

  it('calls onReset when the button is clicked', async () => {
    render(<EmptyState onReset={mocks.onReset} />)
    const resetButton = screen.getByRole('button', { name: 'Ver todos os anúncios' })

    expect(resetButton).toBeVisible()
    await userEvent.click(resetButton)

    expect(mocks.onReset).toHaveBeenCalledTimes(1)
  })
})
