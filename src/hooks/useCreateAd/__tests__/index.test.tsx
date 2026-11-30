import { renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { apiValidationDetails, makeInternalError, makeValidationError } from '@/test/apiErrors'
import { makeAd } from '@/test/fixtures'
import { createQueryWrapper, createTestQueryClient } from '@/test/utils'
import type { AdsCreateRequestType } from '@/types/ads'
import { useCreateAd } from '..'

const { createAdMock } = vi.hoisted(() => ({
  createAdMock: vi.fn(),
}))

vi.mock('@/services/createAd', () => ({ createAd: createAdMock }))

const adPayload: AdsCreateRequestType = {
  title: 'Mesa de escritório compacta',
  description: 'Mesa de madeira em bom estado.',
  price: 350,
  category: 'casa-decoracao',
  imageUrl: 'https://picsum.photos/seed/mesa/600/400',
}
const createdAd = makeAd({ ...adPayload, id: 'ad-025' })

describe('useCreateAd', () => {
  beforeEach(() => {
    createAdMock.mockReset()
    createAdMock.mockReturnValue(createdAd)
  })

  it('sends the payload to the service and returns the created ad', async () => {
    const { result } = renderHook(() => useCreateAd(), { wrapper: createQueryWrapper() })
    result.current.mutate(adPayload)

    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    const payloadSentToService = createAdMock.mock.calls[0][0]

    expect(payloadSentToService).toEqual(adPayload)
    expect(result.current.data).toEqual(createdAd)
  })

  it('invalidates the ads queries after a successful creation', async () => {
    const expectedInvalidation = { queryKey: ['ads'] }
    const queryClient = createTestQueryClient()
    const invalidateQueries = vi.spyOn(queryClient, 'invalidateQueries')

    const { result } = renderHook(() => useCreateAd(), { wrapper: createQueryWrapper(queryClient) })
    result.current.mutate(adPayload)

    await waitFor(() => expect(invalidateQueries).toHaveBeenCalledWith(expectedInvalidation))
  })

  it('exposes the validation details returned by the API and does not invalidate', async () => {
    const expectedStatus = 400
    const expectedDetails = [apiValidationDetails.invalidTitle, apiValidationDetails.invalidCategory]
    const expectedBody = { error: 'validation_error', details: expectedDetails }

    const queryClient = createTestQueryClient()
    const invalidateQueries = vi.spyOn(queryClient, 'invalidateQueries')

    createAdMock.mockImplementation(() => {
      throw makeValidationError(expectedDetails)
    })

    const { result } = renderHook(() => useCreateAd(), { wrapper: createQueryWrapper(queryClient) })
    result.current.mutate(adPayload)

    await waitFor(() => expect(result.current.isError).toBe(true))

    expect(result.current.error?.response?.status).toBe(expectedStatus)
    expect(result.current.error?.response?.data).toEqual(expectedBody)
    expect(invalidateQueries).not.toHaveBeenCalled()
  })

  it('exposes the internal server error returned by the API and does not invalidate', async () => {
    const expectedStatus = 500
    const expectedBody = { error: 'internal_error' }

    const queryClient = createTestQueryClient()
    const invalidateQueries = vi.spyOn(queryClient, 'invalidateQueries')

    createAdMock.mockImplementation(() => {
      throw makeInternalError()
    })

    const { result } = renderHook(() => useCreateAd(), { wrapper: createQueryWrapper(queryClient) })
    result.current.mutate(adPayload)

    await waitFor(() => expect(result.current.isError).toBe(true))
    
    expect(result.current.error?.response?.status).toBe(expectedStatus)
    expect(result.current.error?.response?.data).toEqual(expectedBody)
    expect(invalidateQueries).not.toHaveBeenCalled()
  })
})
