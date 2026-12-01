import { describe, expect, it } from 'vitest'
import { formatAdDate } from '..'

const now = new Date(2026, 10, 20, 15, 0)

describe('formatAdDate', () => {
  it('shows the time for ads created today', () => {
    const createdToday = new Date(2026, 10, 20, 10, 30).toISOString()
    const expectedLabel = 'Hoje, 10:30'

    const label = formatAdDate(createdToday, now)

    expect(label).toBe(expectedLabel)
  })

  it('shows "Ontem" for ads created the day before', () => {
    const createdYesterday = new Date(2026, 10, 19, 23, 59).toISOString()
    const expectedLabel = 'Ontem'

    const label = formatAdDate(createdYesterday, now)

    expect(label).toBe(expectedLabel)
  })

  it('shows how many days ago for older ads', () => {
    const createdThreeDaysAgo = new Date(2026, 10, 17, 8, 0).toISOString()
    const expectedLabel = 'Há 3 dias'

    const label = formatAdDate(createdThreeDaysAgo, now)

    expect(label).toBe(expectedLabel)
  })
})
