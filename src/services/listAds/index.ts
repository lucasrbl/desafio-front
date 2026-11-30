import { api } from '@/modules/axios'
import type { ListAdsResponseType } from '@/types/ads'

/**
 * Retorna a listagem paginada de anúncios.
 *
 * @param params - Query string repassada diretamente à API (`q`, `category`, `page`, `pageSize`). Todos opcionais.
 * @returns Promise com `data` (anúncios da página) e `pagination`.
 * @throws AxiosError com status `400` e corpo `AdsErrorResponseType` quando algum parâmetro é inválido.
 */
export async function listAds(params?: URLSearchParams): Promise<ListAdsResponseType> {
  const { data } = await api.get<ListAdsResponseType>('/v1/ads', { params })
  return data
}
