import { describe, expect, it } from 'vitest'
import { formatPrice } from '..'

const blankSpace = '\u00A0'

describe('formatPrice', () => {
  it('formats a whole amount in reais with two decimal places', () => {
    const price = 750
    const expectedLabel = `R$${blankSpace}750,00`

    const label = formatPrice(price)

    expect(label).toBe(expectedLabel)
  })

  it('uses a dot as thousands separator and a comma as decimal separator', () => {
    const price = 1250
    const expectedLabel = `R$${blankSpace}1.250,00`

    const label = formatPrice(price)

    expect(label).toBe(expectedLabel)
  })

  it('keeps the cents of the amount', () => {
    const price = 949.9
    const expectedLabel = `R$${blankSpace}949,90`

    const label = formatPrice(price)

    expect(label).toBe(expectedLabel)
  })

  it('separates every group of thousands in large amounts', () => {
    const price = 1234567.89
    const expectedLabel = `R$${blankSpace}1.234.567,89`

    const label = formatPrice(price)

    expect(label).toBe(expectedLabel)
  })

  it('rounds to two decimal places', () => {
    const priceWithManyDecimals = 1.999
    const expectedLabel = `R$${blankSpace}2,00`

    const label = formatPrice(priceWithManyDecimals)

    expect(label).toBe(expectedLabel)
  })

  it('formats zero', () => {
    const price = 0
    const expectedLabel = `R$${blankSpace}0,00`

    const label = formatPrice(price)

    expect(label).toBe(expectedLabel)
  })

  it('places the minus sign before the currency symbol for negative amounts', () => {
    const price = -10
    const expectedLabel = `-R$${blankSpace}10,00`

    const label = formatPrice(price)

    expect(label).toBe(expectedLabel)
  })
})
