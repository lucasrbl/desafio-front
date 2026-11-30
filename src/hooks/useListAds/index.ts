import { keepPreviousData, useQuery } from '@tanstack/react-query'
import type { AxiosError } from 'axios'
import { listAds } from '@/services'
import type { AdsErrorResponseType, ListAdsResponseType } from '@/types/ads'

export function useListAds(params?: URLSearchParams) {
  return useQuery<ListAdsResponseType, AxiosError<AdsErrorResponseType>>({
    queryKey: ['ads', params?.toString()],
    queryFn: () => listAds(params),
    placeholderData: keepPreviousData,
  })
}
