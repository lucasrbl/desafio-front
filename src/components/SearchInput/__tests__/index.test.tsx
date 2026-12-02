import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { SearchInput } from '..'

const debounceDelay = 400

describe('SearchInput', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    // Testing Library only advances fake timers on its own async helpers when a `jest` global exists.
    vi.stubGlobal('jest', { advanceTimersByTime: vi.advanceTimersByTime.bind(vi) })
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  function setup(props: Partial<Parameters<typeof SearchInput>[0]> = {}) {
    const onSearch = vi.fn()
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    const { unmount } = render(<SearchInput onSearch={onSearch} delay={debounceDelay} {...props} />)
    const searchInput = screen.getByRole('searchbox', { name: 'Buscar anúncios' })

    return { onSearch, user, unmount, searchInput }
  }

  it('starts with the default value', () => {
    const defaultSearch = 'sofa'

    const { searchInput } = setup({ defaultValue: defaultSearch })

    expect(searchInput).toBeVisible()
    expect(searchInput).toHaveValue(defaultSearch)
  })

  it('calls onSearch once, after the delay, with the trimmed text', async () => {
    const typedText = ' sofa '
    const expectedSearchTerm = 'sofa'
    const { onSearch, user, searchInput } = setup()

    await user.type(searchInput, typedText)
    expect(onSearch).not.toHaveBeenCalled()

    await waitFor(() => expect(onSearch).toHaveBeenCalledWith(expectedSearchTerm))
    expect(onSearch).toHaveBeenCalledTimes(1)
  })

  it('restarts the delay on every keystroke', async () => {
    const almostDelay = debounceDelay - 100
    const expectedSearchTerm = 'ab'
    const { onSearch, user, searchInput } = setup()

    await user.type(searchInput, 'a')
    vi.advanceTimersByTime(almostDelay)
    await user.type(searchInput, 'b')
    vi.advanceTimersByTime(almostDelay)
    expect(onSearch).not.toHaveBeenCalled()

    await waitFor(() => expect(onSearch).toHaveBeenCalledWith(expectedSearchTerm))
    expect(onSearch).toHaveBeenCalledTimes(1)
  })

  it('shows the clear button only when there is text', async () => {
    const { user, searchInput } = setup()
    const clearButtonBeforeTyping = screen.queryByRole('button', { name: 'Limpar busca' })
    expect(clearButtonBeforeTyping).not.toBeInTheDocument()

    await user.type(searchInput, 'a')

    const clearButtonAfterTyping = screen.getByRole('button', { name: 'Limpar busca' })
    expect(clearButtonAfterTyping).toBeVisible()
  })

  it('clears the text and searches immediately when the clear button is clicked', async () => {
    const emptySearchTerm = ''
    const { onSearch, user, searchInput } = setup({ defaultValue: 'sofa' })
    const clearButton = screen.getByRole('button', { name: 'Limpar busca' })

    await user.click(clearButton)

    expect(searchInput).toHaveValue(emptySearchTerm)
    expect(onSearch).toHaveBeenCalledTimes(1)
    expect(onSearch).toHaveBeenCalledWith(emptySearchTerm)
  })

  it('does not search after being unmounted', async () => {
    const { onSearch, user, unmount, searchInput } = setup()
    await user.type(searchInput, 'sofa')

    unmount()
    vi.advanceTimersByTime(debounceDelay)

    expect(onSearch).not.toHaveBeenCalled()
  })
})
