import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Modal } from '..'

const modalTitle = 'Criar novo anúncio'
const modalDescription = 'Preencha os dados do item.'

function setup(props: Partial<Parameters<typeof Modal>[0]> = {}) {
  const onClose = vi.fn()
  const user = userEvent.setup()
  const view = render(
    <Modal title={modalTitle} description={modalDescription} onClose={onClose} {...props}>
      <button>Primeiro</button>
      <button>Último</button>
    </Modal>,
  )

  return { onClose, user, ...view }
}

describe('Modal', () => {
  it('renders an accessible dialog with its title, description and content', () => {
    setup()

    const dialog = screen.getByRole('dialog', { name: modalTitle })
    const firstButton = screen.getByRole('button', { name: 'Primeiro' })

    expect(dialog).toBeVisible()
    expect(dialog).toHaveAccessibleDescription(modalDescription)
    expect(firstButton).toBeVisible()
  })

  it('renders outside of the component tree, in the document body', () => {
    const { container } = setup()

    const dialog = screen.getByRole('dialog')

    expect(container).toBeEmptyDOMElement()
    expect(document.body).toContainElement(dialog)
  })

  it('calls onClose when the close button is clicked', async () => {
    const { onClose, user } = setup()
    const closeButton = screen.getByRole('button', { name: 'Fechar' })

    await user.click(closeButton)

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('calls onClose when Escape is pressed', async () => {
    const { onClose, user } = setup()

    await user.keyboard('{Escape}')

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('calls onClose when clicking the overlay, but not when clicking inside the dialog', async () => {
    const { onClose, user } = setup()
    const dialog = screen.getByRole('dialog')
    const overlay = screen.getByTestId('modal-overlay')

    await user.click(dialog)
    expect(onClose).not.toHaveBeenCalled()

    await user.click(overlay)
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('moves the focus into the dialog when opened and gives it back when closed', async () => {
    const openerButton = document.createElement('button')
    document.body.append(openerButton)
    openerButton.focus()

    const { unmount } = setup()
    const dialog = screen.getByRole('dialog')
    await waitFor(() => expect(dialog).toContainElement(document.activeElement as HTMLElement))

    unmount()

    await waitFor(() => expect(openerButton).toHaveFocus())
    openerButton.remove()
  })

  it('keeps the focus inside the dialog when tabbing past the last or first element', async () => {
    const { user } = setup()
    const closeButton = screen.getByRole('button', { name: 'Fechar' })
    const lastButton = screen.getByRole('button', { name: 'Último' })

    lastButton.focus()
    await user.tab()
    expect(closeButton).toHaveFocus()

    await user.tab({ shift: true })
    expect(lastButton).toHaveFocus()
  })

  it('locks the page scroll while open and restores it when closed', async () => {
    const { unmount } = setup()
    expect(document.body).toHaveAttribute('data-scroll-locked')

    unmount()

    await waitFor(() => expect(document.body).not.toHaveAttribute('data-scroll-locked'))
  })
})
