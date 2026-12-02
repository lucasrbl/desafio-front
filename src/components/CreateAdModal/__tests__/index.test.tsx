import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  apiValidationDetails,
  fillAdForm,
  makeAd,
  makeInternalError,
  makeInvalidJsonError,
  makeNetworkError,
  makePayloadTooLargeError,
  makeValidationError,
} from '@/test/mocks'
import { renderWithProviders } from '@/test/setup'
import { CreateAdModal } from '..'

const { createAdMock } = vi.hoisted(() => ({
  createAdMock: vi.fn(),
}))

vi.mock('@/services/createAd', () => ({ createAd: createAdMock }))

const submitButtonName = 'Publicar anúncio'
const createdAd = makeAd({ id: 'ad-025' })

function LocationDisplay() {
  const { pathname, search } = useLocation()
  return <p data-testid="location">{`${pathname}${search}`}</p>
}

function renderModal(route = '/anuncios/novo') {
  renderWithProviders(
    <>
      <Routes>
        <Route path="/anuncios" element={<Outlet />}>
          <Route path="novo" element={<CreateAdModal />} />
        </Route>
      </Routes>
      <LocationDisplay />
    </>,
    { route },
  )

  return userEvent.setup()
}

function getCurrentLocation() {
  return screen.getByTestId('location').textContent
}

async function waitForModalToClose() {
  await waitFor(() => {
    const closedDialog = screen.queryByRole('dialog')
    expect(closedDialog).not.toBeInTheDocument()
  })
}

describe('CreateAdModal', () => {
  beforeEach(() => {
    createAdMock.mockReset()
    createAdMock.mockReturnValue(createdAd)
  })

  it('renders the dialog with the title and the form', () => {
    renderModal()

    const dialog = screen.getByRole('dialog', { name: 'Criar novo anúncio' })
    const submitButton = screen.getByRole('button', { name: submitButtonName })

    expect(dialog).toBeVisible()
    expect(submitButton).toBeVisible()
  })

  it('sends the payload to the hook and closes the modal after creating', async () => {
    const expectedPayload = {
      title: 'Mesa de escritório compacta',
      description: 'Mesa de madeira em bom estado.',
      price: 350.5,
      category: 'casa-decoracao',
      imageUrl: 'https://picsum.photos/seed/mesa/600/400',
    }
    const expectedLocationAfterClosing = '/anuncios'
    const user = renderModal()

    await fillAdForm(user)
    await user.click(screen.getByRole('button', { name: submitButtonName }))

    await waitForModalToClose()
    const payloadSentToService = createAdMock.mock.calls[0][0]
    expect(payloadSentToService).toEqual(expectedPayload)
    expect(getCurrentLocation()).toBe(expectedLocationAfterClosing)
  })

  it('keeps the list filters when the modal is closed', async () => {
    const routeWithFilters = '/anuncios/novo?q=sofa&category=moda'
    const expectedLocationAfterClosing = '/anuncios?q=sofa&category=moda'
    const user = renderModal(routeWithFilters)
    const cancelButton = screen.getByRole('button', { name: 'Cancelar' })

    await user.click(cancelButton)

    await waitForModalToClose()
    expect(getCurrentLocation()).toBe(expectedLocationAfterClosing)
  })

  it('closes the modal with the close button', async () => {
    const user = renderModal()
    const closeButton = screen.getByRole('button', { name: 'Fechar' })

    await user.click(closeButton)
    await waitForModalToClose()
  })

  it('closes the modal when Escape is pressed', async () => {
    const user = renderModal()

    await user.keyboard('{Escape}')

    await waitForModalToClose()
  })

  it('does not call the service when the form is invalid', async () => {
    const missingCategoryMessage = 'Selecione uma categoria.'
    const user = renderModal()

    await user.click(screen.getByRole('button', { name: submitButtonName }))

    const categoryError = screen.getByText(missingCategoryMessage)
    expect(createAdMock).not.toHaveBeenCalled()
    expect(categoryError).toBeVisible()
  })

  it('disables the button while the request is pending', async () => {
    createAdMock.mockReturnValue(new Promise(() => {}))
    const user = renderModal()

    await fillAdForm(user)
    await user.click(screen.getByRole('button', { name: submitButtonName }))

    const submittingButton = await screen.findByRole('button', { name: 'Publicando anúncio...' })
    expect(submittingButton).toBeVisible()
    expect(submittingButton).toBeDisabled()
  })

  it('hides the failure banner when a field is edited', async () => {
    createAdMock.mockImplementation(() => {
      throw makeInternalError()
    })
    const user = renderModal()

    await fillAdForm(user)
    await user.click(screen.getByRole('button', { name: submitButtonName }))
    const failureBanner = await screen.findByRole('alert')
    expect(failureBanner).toBeVisible()

    await user.type(screen.getByLabelText(/título do anúncio/i), '!')

    await waitFor(() => {
      const staleBanner = screen.queryByRole('alert')
      expect(staleBanner).not.toBeInTheDocument()
    })
  })

  it('keeps the data and allows retrying after a network failure', async () => {
    const expectedFailureMessage = 'Falha ao salvar anúncio. Seus dados foram preservados para reenvio.'
    const preservedTitle = 'Mesa de escritório compacta'
    const expectedCreateCallCount = 2
    createAdMock.mockImplementationOnce(() => {
      throw makeNetworkError()
    })
    const user = renderModal()

    await fillAdForm(user)
    await user.click(screen.getByRole('button', { name: submitButtonName }))

    const failureBanner = await screen.findByRole('alert')
    const titleInput = screen.getByLabelText(/título do anúncio/i)
    expect(failureBanner).toBeVisible()
    expect(failureBanner).toHaveTextContent(expectedFailureMessage)
    expect(titleInput).toHaveValue(preservedTitle)

    await user.click(screen.getByRole('button', { name: 'Tentar enviar novamente' }))

    await waitForModalToClose()
    expect(createAdMock).toHaveBeenCalledTimes(expectedCreateCallCount)
  })

  it.each([
    ['400 validation_error', () => makeValidationError([apiValidationDetails.invalidTitle])],
    ['400 invalid_json', makeInvalidJsonError],
    ['413 payload too large', makePayloadTooLargeError],
    ['500 internal_error', makeInternalError],
  ])('shows the failure banner when the API answers %s', async (_description, makeError) => {
    const expectedFailureMessage = 'Falha ao salvar anúncio. Seus dados foram preservados para reenvio.'
    createAdMock.mockImplementation(() => {
      throw makeError()
    })
    const user = renderModal()

    await fillAdForm(user)
    await user.click(screen.getByRole('button', { name: submitButtonName }))

    const failureBanner = await screen.findByRole('alert')
    expect(failureBanner).toBeVisible()
    expect(failureBanner).toHaveTextContent(expectedFailureMessage)
  })
})
