import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AdDescriptionInfo } from '..'

const description = 'Mountain bike em alumínio, freios a disco e câmbio Shimano de 21 marchas.'
const infoButtonName = 'Ver descrição do anúncio'

function mockTextHeights(scrollHeight: number, clientHeight: number) {
  vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(scrollHeight)
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(clientHeight)
}

function setup() {
  const user = userEvent.setup()
  render(<AdDescriptionInfo description={description} />)
  const infoButton = screen.getByRole('button', { name: infoButtonName })

  return { user, infoButton }
}

describe('AdDescriptionInfo', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('shows only the info icon until it is hovered', () => {
    const { infoButton } = setup()

    const hiddenDescription = screen.queryByText(description)

    expect(infoButton).toBeVisible()
    expect(hiddenDescription).not.toBeInTheDocument()
  })

  it('shows the description when the icon is hovered', async () => {
    const { user, infoButton } = setup()

    await user.hover(infoButton)

    const shownDescription = await screen.findByText(description)
    expect(shownDescription).toBeVisible()
  })

  it('shows the description when the icon is clicked, for touch screens', async () => {
    const { user, infoButton } = setup()

    await user.click(infoButton)

    const shownDescription = await screen.findByText(description)
    expect(shownDescription).toBeVisible()
  })

  it('limits the description to five lines', async () => {
    const { user, infoButton } = setup()

    await user.hover(infoButton)

    const shownDescription = await screen.findByText(description)
    expect(shownDescription).toHaveClass('line-clamp-5')
  })

  it('does not offer "Ler mais" when the description fits in the five lines', async () => {
    mockTextHeights(100, 100)
    const { user, infoButton } = setup()

    await user.hover(infoButton)

    await screen.findByText(description)
    const readMoreButton = screen.queryByRole('button', { name: 'Ler mais' })
    expect(readMoreButton).not.toBeInTheDocument()
  })

  it('shows the whole description when "Ler mais" is clicked', async () => {
    mockTextHeights(200, 100)
    const { user, infoButton } = setup()
    await user.hover(infoButton)
    const readMoreButton = await screen.findByRole('button', { name: 'Ler mais' })

    await user.click(readMoreButton)

    const fullDescription = screen.getByText(description)
    const staleReadMoreButton = screen.queryByRole('button', { name: 'Ler mais' })
    expect(fullDescription).not.toHaveClass('line-clamp-5')
    expect(fullDescription).toBeVisible()
    expect(staleReadMoreButton).not.toBeInTheDocument()
  })

  it('goes back to five lines after the card is closed and opened again', async () => {
    mockTextHeights(200, 100)
    const { user, infoButton } = setup()
    await user.click(infoButton)
    await user.click(await screen.findByRole('button', { name: 'Ler mais' }))
    expect(screen.getByText(description)).not.toHaveClass('line-clamp-5')

    await user.keyboard('{Escape}')
    await user.click(infoButton)

    const reopenedDescription = await screen.findByText(description)
    expect(reopenedDescription).toHaveClass('line-clamp-5')
    expect(screen.getByRole('button', { name: 'Ler mais' })).toBeVisible()
  })
})
