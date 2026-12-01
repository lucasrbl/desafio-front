import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { makeAd } from '@/test/fixtures'
import type { AdsType } from '@/types/ads'
import { AdsGrid } from '..'

describe('AdsGrid', () => {
  it('renders one card per ad', () => {
    const sofaAd = makeAd({ id: 'ad-001', title: 'Sofá 3 lugares' })
    const notebookAd = makeAd({ id: 'ad-002', title: 'Notebook 15 polegadas' })
    const ads = [sofaAd, notebookAd]

    render(<AdsGrid ads={ads} />)

    const cards = screen.getAllByRole('listitem')
    const sofaTitle = screen.getByRole('heading', { name: sofaAd.title })
    const notebookTitle = screen.getByRole('heading', { name: notebookAd.title })

    expect(cards).toHaveLength(ads.length)
    expect(sofaTitle).toBeVisible()
    expect(notebookTitle).toBeVisible()
  })

  it('renders an empty list without ads', () => {
    const noAds: AdsType[] = []

    render(<AdsGrid ads={noAds} />)

    const cards = screen.queryAllByRole('listitem')
    expect(cards).toHaveLength(0)
  })
})
