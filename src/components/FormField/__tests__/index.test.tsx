import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { FormField } from '..'

const fieldId = 'title'
const hintText = 'Seja específico'

describe('FormField', () => {
  it('associates the label with the control and marks required fields', () => {
    render(
      <FormField id={fieldId} label="Título" required>
        <input id={fieldId} />
      </FormField>,
    )

    const control = screen.getByLabelText(/título/i)
    const requiredMark = screen.getByText('*')

    expect(control).toBeVisible()
    expect(requiredMark).toBeVisible()
  })

  it('does not mark optional fields', () => {
    render(
      <FormField id={fieldId} label="Título">
        <input id={fieldId} />
      </FormField>,
    )

    const requiredMark = screen.queryByText('*')

    expect(requiredMark).not.toBeInTheDocument()
  })

  it('shows the counter and the hint', () => {
    const counterText = '4 / 100 caracteres'

    render(
      <FormField id={fieldId} label="Título" charCounter={counterText} hint={hintText}>
        <input id={fieldId} />
      </FormField>,
    )

    const counter = screen.getByText(counterText)
    const hint = screen.getByText(hintText)

    expect(counter).toBeVisible()
    expect(hint).toBeVisible()
  })

  it('replaces the hint by the error message', () => {
    const errorText = 'Título inválido'
    const expectedErrorId = 'title-error'

    render(
      <FormField id={fieldId} label="Título" hint={hintText} error={errorText}>
        <input id={fieldId} />
      </FormField>,
    )

    const error = screen.getByText(errorText)
    const hiddenHint = screen.queryByText(hintText)

    expect(error).toBeVisible()
    expect(error).toHaveAttribute('id', expectedErrorId)
    expect(hiddenHint).not.toBeInTheDocument()
  })
})
