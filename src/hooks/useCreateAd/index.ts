import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { AxiosError } from 'axios'
import { createAd } from '@/services'
import type {
  AdsCreateRequestType,
  CreateAdsResponseType,
  AdsErrorResponseType,
} from '@/types/ads'

export function useCreateAd() {
  const queryClient = useQueryClient()

  return useMutation<CreateAdsResponseType, AxiosError<AdsErrorResponseType>, AdsCreateRequestType>({
    mutationFn: createAd,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ads'] }),
  })
}
