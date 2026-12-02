import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { CategoryFilter } from '..'

const mocks = vi.hoisted(() => ({
  onChange: vi.fn(),
}))

describe('CategoryFilter', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders the select (small screens) and the menu (larger screens)', () => {
    render(<CategoryFilter value="" onChange={mocks.onChange} />)

    const categorySelect = screen.getByRole('combobox', { name: 'Filtrar por categoria' })
    const categoryMenu = screen.getByRole('navigation', { name: 'Filtrar por categoria' })

    expect(categorySelect).toBeVisible()
    expect(categoryMenu).toBeVisible()
  })

  it('shows the same selected category in both', () => {
    const selectedCategoryId = 'moda'

    render(<CategoryFilter value={selectedCategoryId} onChange={mocks.onChange} />)

    const categorySelect = screen.getByRole('combobox')
    const selectedMenuOption = screen.getByRole('button', { name: 'Moda' })

    expect(categorySelect).toHaveValue(selectedCategoryId)
    expect(selectedMenuOption).toHaveAttribute('aria-pressed', 'true')
  })

  it('calls onChange when choosing through the select', async () => {
    const chosenCategoryId = 'veiculos'
    render(<CategoryFilter value="" onChange={mocks.onChange} />)
    const categorySelect = screen.getByRole('combobox')

    await userEvent.selectOptions(categorySelect, chosenCategoryId)

    expect(mocks.onChange).toHaveBeenCalledWith(chosenCategoryId)
  })

  it('calls onChange when choosing through the menu', async () => {
    const chosenCategoryId = 'esportes'
    render(<CategoryFilter value="" onChange={mocks.onChange} />)
    const sportsOption = screen.getByRole('button', { name: 'Esportes' })

    await userEvent.click(sportsOption)

    expect(mocks.onChange).toHaveBeenCalledWith(chosenCategoryId)
  })
})
