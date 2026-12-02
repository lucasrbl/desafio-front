import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { apiValidationDetails, fillAdForm } from '@/test/mocks'
import { AdForm } from '..'

const mocks = vi.hoisted(() => ({
  onSubmit: vi.fn(),
  onCancel: vi.fn(),
  onEdit: vi.fn(),
}))

const invalidTitleMessage = 'O título deve ter entre 10 e 100 caracteres.'
const missingPriceMessage = 'Informe o preço do anúncio.'
const invalidPriceMessage = 'O preço deve ser um número maior que zero.'
const missingCategoryMessage = 'Selecione uma categoria.'
const missingDescriptionMessage = 'Informe a descrição do anúncio.'
const missingImageUrlMessage = 'Informe a URL da imagem.'

function setup(props: Partial<Parameters<typeof AdForm>[0]> = {}) {
  const user = userEvent.setup()
  render(<AdForm isSubmitting={false} onSubmit={mocks.onSubmit} onCancel={mocks.onCancel} {...props} />)

  return { user }
}

describe('AdForm', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('updates the character counters while typing', async () => {
    const { user } = setup()
    const initialTitleCounter = screen.getByText('0 / 100 caracteres')
    const initialDescriptionCounter = screen.getByText('0 / 2000 caracteres')
    expect(initialTitleCounter).toBeVisible()
    expect(initialDescriptionCounter).toBeVisible()

    await user.type(screen.getByLabelText(/título do anúncio/i), 'Mesa')
    await user.type(screen.getByLabelText(/descrição detalhada/i), 'Boa mesa')

    const updatedTitleCounter = screen.getByText('4 / 100 caracteres')
    const updatedDescriptionCounter = screen.getByText('8 / 2000 caracteres')
    expect(updatedTitleCounter).toBeVisible()
    expect(updatedDescriptionCounter).toBeVisible()
  })

  it('validates a field when it loses focus and clears the error when edited', async () => {
    const { user } = setup()
    const titleInput = screen.getByLabelText(/título do anúncio/i)

    await user.type(titleInput, 'Mesa')
    await user.tab()

    const titleError = await screen.findByText(invalidTitleMessage)
    expect(titleError).toBeVisible()
    expect(titleInput).toHaveAttribute('aria-invalid', 'true')

    await user.type(titleInput, ' de escritório')

    const staleTitleError = screen.queryByText(invalidTitleMessage)
    expect(staleTitleError).not.toBeInTheDocument()
  })

  it('shows every required error and does not submit an empty form', async () => {
    const { user } = setup()
    const submitButton = screen.getByRole('button', { name: 'Publicar anúncio' })

    await user.click(submitButton)

    const titleError = await screen.findByText(invalidTitleMessage)
    const priceError = screen.getByText(missingPriceMessage)
    const categoryError = screen.getByText(missingCategoryMessage)
    const descriptionError = screen.getByText(missingDescriptionMessage)
    const imageUrlError = screen.getByText(missingImageUrlMessage)
    const secondaryPriceError = screen.queryByText(invalidPriceMessage)

    expect(mocks.onSubmit).not.toHaveBeenCalled()
    expect(secondaryPriceError).not.toBeInTheDocument()
    expect(titleError).toBeVisible()
    expect(priceError).toBeVisible()
    expect(categoryError).toBeVisible()
    expect(descriptionError).toBeVisible()
    expect(imageUrlError).toBeVisible()
  })

  it('submits the normalized payload when the form is valid', async () => {
    const expectedPayload = {
      title: 'Mesa de escritório compacta',
      description: 'Mesa de madeira em bom estado.',
      price: 350.5,
      category: 'casa-decoracao',
      imageUrl: 'https://picsum.photos/seed/mesa/600/400',
    }
    const { user } = setup()
    const submitButton = screen.getByRole('button', { name: 'Publicar anúncio' })

    await fillAdForm(user)
    await user.click(submitButton)

    await waitFor(() => expect(mocks.onSubmit).toHaveBeenCalledWith(expectedPayload))
  })

  it('shows the errors returned by the server', () => {
    const serverTitleMessage = apiValidationDetails.invalidTitle.message

    setup({ serverErrors: { title: serverTitleMessage } })

    const serverTitleError = screen.getByText(serverTitleMessage)
    expect(serverTitleError).toBeVisible()
  })

  it('shows the submit error banner with a retry button', async () => {
    const submitErrorMessage = 'Falha ao salvar anúncio. Seus dados foram preservados para reenvio.'
    const { user } = setup({ submitError: submitErrorMessage })
    const errorBanner = screen.getByRole('alert')
    const retryButton = screen.getByRole('button', { name: 'Tentar enviar novamente' })
    expect(errorBanner).toBeVisible()
    expect(errorBanner).toHaveTextContent(submitErrorMessage)

    await fillAdForm(user)
    await user.click(retryButton)

    await waitFor(() => expect(mocks.onSubmit).toHaveBeenCalledTimes(1))
  })

  it('disables the submit button while submitting', () => {
    setup({ isSubmitting: true })

    const submittingButton = screen.getByRole('button', { name: 'Publicando anúncio...' })

    expect(submittingButton).toBeVisible()
    expect(submittingButton).toBeDisabled()
  })

  it('calls onEdit when a field changes and onCancel when cancelling', async () => {
    const { user } = setup({ onEdit: mocks.onEdit })
    const titleInput = screen.getByLabelText(/título do anúncio/i)
    const cancelButton = screen.getByRole('button', { name: 'Cancelar' })

    await user.type(titleInput, 'M')
    expect(mocks.onEdit).toHaveBeenCalled()

    await user.click(cancelButton)
    expect(mocks.onCancel).toHaveBeenCalledTimes(1)
  })
})
