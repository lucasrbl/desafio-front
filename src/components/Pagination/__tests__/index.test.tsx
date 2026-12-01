import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Pagination } from '..'

const defaultProps = { page: 1, pageSize: 8, totalItems: 24, totalPages: 3, onPageChange: vi.fn() }

describe('Pagination', () => {
  it('shows the range of items being displayed', () => {
    const expectedSummary = 'Mostrando 1 a 8 de 24 anúncios'

    render(<Pagination {...defaultProps} />)

    expect(screen.getByText(expectedSummary)).toBeVisible()
  })

  it('limits the range to the total on the last page', () => {
    const expectedSummary = 'Mostrando 17 a 20 de 20 anúncios'

    render(<Pagination {...defaultProps} page={3} totalItems={20} />)

    expect(screen.getByText(expectedSummary)).toBeVisible()
  })

  it('marks the current page', () => {
    render(<Pagination {...defaultProps} page={2} />)

    const currentPageButton = screen.getByRole('button', { name: 'Página 2' })
    const otherPageButton = screen.getByRole('button', { name: 'Página 1' })

    expect(currentPageButton).toBeVisible()
    expect(currentPageButton).toHaveAttribute('aria-current', 'page')
    expect(otherPageButton).not.toHaveAttribute('aria-current')
  })

  it('disables "Anterior" on the first page and "Próxima" on the last one', () => {
    const { rerender } = render(<Pagination {...defaultProps} page={1} />)

    const previousButtonOnFirstPage = screen.getByRole('button', { name: 'Anterior' })
    const nextButtonOnFirstPage = screen.getByRole('button', { name: 'Próxima' })

    expect(previousButtonOnFirstPage).toBeDisabled()
    expect(nextButtonOnFirstPage).toBeEnabled()

    rerender(<Pagination {...defaultProps} page={3} />)

    const previousButtonOnLastPage = screen.getByRole('button', { name: 'Anterior' })
    const nextButtonOnLastPage = screen.getByRole('button', { name: 'Próxima' })

    expect(previousButtonOnLastPage).toBeEnabled()
    expect(nextButtonOnLastPage).toBeDisabled()
  })

  it('calls onPageChange for page numbers and for the previous/next buttons', async () => {

    const onPageChange = vi.fn()

    const expectedPageChanges = [[3], [1], [3]]

    render(<Pagination {...defaultProps} page={2} onPageChange={onPageChange} />)

    const pageThreeButton = screen.getByRole('button', { name: 'Página 3' })
    const previousButton = screen.getByRole('button', { name: 'Anterior' })
    const nextButton = screen.getByRole('button', { name: 'Próxima' })

    await userEvent.click(pageThreeButton)
    await userEvent.click(previousButton)
    await userEvent.click(nextButton)

    expect(onPageChange.mock.calls).toEqual(expectedPageChanges)
  })

  it('shows a window of at most five page buttons around the current page', () => {
    const expectedVisiblePages = ['3', '4', '5', '6', '7']

    render(<Pagination {...defaultProps} page={5} totalItems={80} totalPages={10} />)

    const pageButtons = screen.getAllByRole('button', { name: /^Página/ })
    const visiblePages = pageButtons.map((button) => button.textContent)
    
    expect(visiblePages).toEqual(expectedVisiblePages)
  })

  it('renders nothing when there are no items', () => {
    const { container } = render(<Pagination {...defaultProps} totalItems={0} totalPages={0} />)

    expect(container).toBeEmptyDOMElement()
  })
})
