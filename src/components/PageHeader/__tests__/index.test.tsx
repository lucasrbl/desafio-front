import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { PageHeader } from '..'

describe('PageHeader', () => {
  it('renders the page title and description', () => {
    const title = 'Anúncios'
    const description =
      'Encontre itens perto de você em diversos departamentos ou busque termos específicos.'

    render(<PageHeader />)

    const titleHeading = screen.getByRole('heading', { level: 1, name: title })
    const descriptionText = screen.getByText(description)

    expect(titleHeading).toBeVisible()
    expect(descriptionText).toBeVisible()
  })
})
