import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { Layout } from '..'

describe('Layout', () => {
  it('renders the header and the matched child route', () => {
    const childRouteContent = 'Conteúdo da rota'

    render(
      <MemoryRouter initialEntries={['/teste']}>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/teste" element={<p>{childRouteContent}</p>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    )

    const header = screen.getByRole('banner')
    const mainContent = screen.getByRole('main')

    expect(header).toBeVisible()
    expect(mainContent).toBeVisible()
    expect(mainContent).toHaveTextContent(childRouteContent)
  })
})
