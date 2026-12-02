import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { CategorySelect } from '..'

const mocks = vi.hoisted(() => ({
  onChange: vi.fn(),
}))

describe('CategorySelect', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('lists the "all" option followed by every category', () => {
    const expectedOptionLabels = [
      'Todas as categorias',
      'Eletrônicos',
      'Moda',
      'Veículos',
      'Esportes',
      'Casa e decoração',
      'Instrumentos musicais',
    ]

    render(<CategorySelect value="" onChange={mocks.onChange} />)

    const optionLabels = screen.getAllByRole('option').map((option) => option.textContent)
    expect(optionLabels).toEqual(expectedOptionLabels)
  })

  it('shows the selected category', () => {
    const selectedCategoryId = 'moda'

    render(<CategorySelect value={selectedCategoryId} onChange={mocks.onChange} />)

    const categorySelect = screen.getByRole('combobox', { name: 'Filtrar por categoria' })
    expect(categorySelect).toBeVisible()
    expect(categorySelect).toHaveValue(selectedCategoryId)
  })

  it('calls onChange with the category id when an option is chosen', async () => {
    const chosenCategoryId = 'esportes'
    render(<CategorySelect value="" onChange={mocks.onChange} />)
    const categorySelect = screen.getByRole('combobox')

    await userEvent.selectOptions(categorySelect, chosenCategoryId)

    expect(mocks.onChange).toHaveBeenCalledWith(chosenCategoryId)
  })

  it('calls onChange with an empty string when "Todas as categorias" is chosen', async () => {
    const allCategoriesValue = ''
    render(<CategorySelect value="moda" onChange={mocks.onChange} />)
    const categorySelect = screen.getByRole('combobox')

    await userEvent.selectOptions(categorySelect, 'Todas as categorias')

    expect(mocks.onChange).toHaveBeenCalledWith(allCategoriesValue)
  })
})
