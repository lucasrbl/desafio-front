import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { CategoryMenu } from '..'

const mocks = vi.hoisted(() => ({
  onChange: vi.fn(),
}))

describe('CategoryMenu', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('lists the "all" option followed by every category, side by side', () => {
    const expectedOptionLabels = [
      'Todas',
      'Eletrônicos',
      'Moda',
      'Veículos',
      'Esportes',
      'Casa e decoração',
      'Instrumentos musicais',
    ]

    render(<CategoryMenu value="" onChange={mocks.onChange} />)

    const menu = screen.getByRole('navigation', { name: 'Filtrar por categoria' })
    const optionButtons = screen.getAllByRole('button')
    const renderedOptionLabels = optionButtons.map((button) => button.textContent)

    expect(menu).toBeVisible()
    expect(renderedOptionLabels).toEqual(expectedOptionLabels)
  })

  it('marks only the selected category as pressed', () => {
    const selectedCategoryId = 'moda'

    render(<CategoryMenu value={selectedCategoryId} onChange={mocks.onChange} />)

    const selectedOption = screen.getByRole('button', { name: 'Moda' })
    const otherOption = screen.getByRole('button', { name: 'Esportes' })
    const allOption = screen.getByRole('button', { name: 'Todas' })

    expect(selectedOption).toBeVisible()
    expect(selectedOption).toHaveAttribute('aria-pressed', 'true')
    expect(otherOption).toHaveAttribute('aria-pressed', 'false')
    expect(allOption).toHaveAttribute('aria-pressed', 'false')
  })

  it('marks the "all" option as pressed when no category is selected', () => {
    const noCategorySelected = ''

    render(<CategoryMenu value={noCategorySelected} onChange={mocks.onChange} />)

    const allOption = screen.getByRole('button', { name: 'Todas' })
    expect(allOption).toHaveAttribute('aria-pressed', 'true')
  })

  it('calls onChange with the category id when an option is clicked', async () => {
    const chosenCategoryId = 'esportes'

    render(<CategoryMenu value="" onChange={mocks.onChange} />)

    const sportsOption = screen.getByRole('button', { name: 'Esportes' })

    await userEvent.click(sportsOption)

    expect(mocks.onChange).toHaveBeenCalledWith(chosenCategoryId)
  })

  it('calls onChange with an empty string when "Todas" is clicked', async () => {
    const allCategoriesValue = ''

    render(<CategoryMenu value="moda" onChange={mocks.onChange} />)
    
    const allOption = screen.getByRole('button', { name: 'Todas' })

    await userEvent.click(allOption)

    expect(mocks.onChange).toHaveBeenCalledWith(allCategoriesValue)
  })
})
