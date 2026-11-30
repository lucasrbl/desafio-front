import { renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { apiValidationDetails, makeInternalError, makeValidationError } from '@/test/apiErrors'
import { makeAd, makeListResponse } from '@/test/fixtures'

import { createQueryWrapper } from '@/test/utils'
import { useListAds } from '..'

const { listAdsMock } = vi.hoisted(() => ({
  listAdsMock: vi.fn(),
}))

vi.mock('@/services/listAds', () => ({ listAds: listAdsMock }))

const listAdsResponse = makeListResponse()

describe('useListAds', () => {
  beforeEach(() => {
    listAdsMock.mockReset()
    listAdsMock.mockReturnValue(listAdsResponse)
  })

  it('returns the ads fetched by the service', async () => {
    const searchParams = new URLSearchParams({ q: 'bicicleta', page: '2' })

    const { result } = renderHook(() => useListAds(searchParams), { wrapper: createQueryWrapper() })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    expect(result.current.data).toEqual(listAdsResponse)
    expect(listAdsMock).toHaveBeenCalledWith(searchParams)
  })

  it('calls the service without params when none are given', async () => {
    const noParams = undefined

    const { result } = renderHook(() => useListAds(), { wrapper: createQueryWrapper() })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(listAdsMock).toHaveBeenCalledWith(noParams)
  })

  it('exposes the internal server error returned by the API', async () => {
    const expectedStatus = 500
    const expectedBody = { error: 'internal_error' }

    listAdsMock.mockImplementation(() => {
      throw makeInternalError()
    })

    const { result } = renderHook(() => useListAds(), { wrapper: createQueryWrapper() })

    await waitFor(() => expect(result.current.isError).toBe(true))

    expect(result.current.error?.response?.status).toBe(expectedStatus)
    expect(result.current.error?.response?.data).toEqual(expectedBody)
  })

  it('exposes the validation details returned by the API for an invalid page', async () => {
    const invalidPageParams = new URLSearchParams({ page: 'abc' })
    const expectedStatus = 400
    const expectedBody = { error: 'validation_error', details: [apiValidationDetails.invalidPage] }

    listAdsMock.mockImplementation(() => {
      throw makeValidationError([apiValidationDetails.invalidPage])
    })

    const { result } = renderHook(() => useListAds(invalidPageParams), { wrapper: createQueryWrapper() })

    await waitFor(() => expect(result.current.isError).toBe(true))

    expect(result.current.error?.response?.status).toBe(expectedStatus)
    expect(result.current.error?.response?.data).toEqual(expectedBody)
  })

  it('fetches again when the params change', async () => {
    const firstPageParams = new URLSearchParams({ page: '1' })
    const secondPageParams = new URLSearchParams({ page: '2' })
    const expectedFetchCount = 2

    const { result, rerender } = renderHook(({ params }) => useListAds(params), {
      wrapper: createQueryWrapper(),
      initialProps: { params: firstPageParams },
    })
    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    rerender({ params: secondPageParams })

    await waitFor(() => expect(listAdsMock).toHaveBeenCalledTimes(expectedFetchCount))
  })

  it('does not fetch again for equal params in a new instance', async () => {
    const firstInstance = new URLSearchParams({ page: '1' })
    const equalInstance = new URLSearchParams({ page: '1' })
    const expectedFetchCount = 1

    const { result, rerender } = renderHook(({ params }) => useListAds(params), {
      wrapper: createQueryWrapper(),
      initialProps: { params: firstInstance },
    })
    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    rerender({ params: equalInstance })

    expect(listAdsMock).toHaveBeenCalledTimes(expectedFetchCount)
  })

  it('keeps the previous page on screen while the next one loads', async () => {
    const firstPageResponse = makeListResponse([makeAd({ id: 'ad-001' })])
    const secondPageResponse = makeListResponse([makeAd({ id: 'ad-002' })])
    
    listAdsMock.mockReturnValueOnce(firstPageResponse).mockReturnValueOnce(secondPageResponse)

    const { result, rerender } = renderHook(({ params }) => useListAds(params), {
      wrapper: createQueryWrapper(),
      initialProps: { params: new URLSearchParams({ page: '1' }) },
    })
    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    rerender({ params: new URLSearchParams({ page: '2' }) })

    expect(result.current.isPlaceholderData).toBe(true)
    expect(result.current.data).toEqual(firstPageResponse)

    await waitFor(() => expect(result.current.isPlaceholderData).toBe(false))
    expect(result.current.data).toEqual(secondPageResponse)
  })
})
