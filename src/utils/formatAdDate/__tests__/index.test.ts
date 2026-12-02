import { describe, expect, it } from 'vitest'
import { formatAdDate } from '..'

const now = new Date(2026, 10, 20, 15, 0)

const oneMonthAgo = new Date(2026, 9, 20, 8, 0)
const twoMonthsAgo = new Date(2026, 8, 20, 8, 0)
const elevenMonthsAgo = new Date(2025, 11, 20, 8, 0)
const oneYearAgo = new Date(2025, 10, 20, 8, 0)
const twoYearsAgo = new Date(2024, 10, 20, 8, 0)
const twelveYearsAgo = new Date(2014, 10, 20, 8, 0)

const thirtyDaysAgo = new Date(2026, 9, 21, 8, 0)
const fortyFiveDaysAgo = new Date(2026, 9, 6, 8, 0)
const fourHundredTenDaysAgo = new Date(2025, 9, 6, 8, 0)

const wholeUnitCases = [
  { period: 'one month', createdAt: oneMonthAgo, expectedLabel: 'Há um mês' },
  { period: 'two months', createdAt: twoMonthsAgo, expectedLabel: 'Há dois meses' },
  { period: 'eleven months', createdAt: elevenMonthsAgo, expectedLabel: 'Há onze meses' },
  { period: 'one year', createdAt: oneYearAgo, expectedLabel: 'Há um ano' },
  { period: 'two years', createdAt: twoYearsAgo, expectedLabel: 'Há dois anos' },
  { period: 'twelve years', createdAt: twelveYearsAgo, expectedLabel: 'Há 12 anos' },
]

const daysCases = [
  { period: '30 days', createdAt: thirtyDaysAgo, expectedLabel: 'Há 30 dias' },
  { period: '45 days', createdAt: fortyFiveDaysAgo, expectedLabel: 'Há 45 dias' },
  { period: '410 days', createdAt: fourHundredTenDaysAgo, expectedLabel: 'Há 410 dias' },
]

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

  it.each(wholeUnitCases)(
    'shows $period ago as a whole unit when the day of the month matches',
    ({ createdAt, expectedLabel }) => {
      const label = formatAdDate(createdAt.toISOString(), now)

      expect(label).toBe(expectedLabel)
    },
  )

  it.each(daysCases)(
    'keeps the days when $period do not close a whole month',
    ({ createdAt, expectedLabel }) => {
      const label = formatAdDate(createdAt.toISOString(), now)

      expect(label).toBe(expectedLabel)
    },
  )

  it('counts a month at the end of a shorter month', () => {
    const lastDayOfFebruary = new Date(2026, 1, 28, 15, 0)
    const createdJanuary31 = new Date(2026, 0, 31, 8, 0).toISOString()
    const expectedLabel = 'Há um mês'

    const label = formatAdDate(createdJanuary31, lastDayOfFebruary)

    expect(label).toBe(expectedLabel)
  })
})
