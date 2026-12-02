import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ErrorState } from '..'

const errorMessage = 'Não foi possível atualizar os anúncios. Tente novamente.'

describe('ErrorState', () => {
  it('announces the error message', () => {
    render(<ErrorState message={errorMessage} onRetry={vi.fn()} />)

    const errorAlert = screen.getByRole('alert')

    expect(errorAlert).toBeVisible()
    expect(errorAlert).toHaveTextContent(errorMessage)
  })

  it('calls onRetry when the button is clicked', async () => {
    const onRetry = vi.fn()

    render(<ErrorState message={errorMessage} onRetry={onRetry} />)
    
    const retryButton = screen.getByRole('button', { name: 'Tentar novamente' })

    expect(retryButton).toBeVisible()
    await userEvent.click(retryButton)

    expect(onRetry).toHaveBeenCalledTimes(1)
  })
})
