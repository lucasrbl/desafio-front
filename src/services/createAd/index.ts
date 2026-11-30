import { api } from '@/modules/axios'
import type { AdsCreateRequestType, CreateAdsResponseType } from '@/types/ads'

/**
 * Cria um novo anúncio.
 *
 * @param body - Dados do anúncio: `title` (10 a 100 caracteres), `description`, `price`, `category` (`id` de uma categoria) e `imageUrl`.
 * @returns Promise com o anúncio criado, incluindo `id` e `createdAt`.
 * @throws AxiosError com status `400` e corpo `AdsErrorResponseType` (`invalid_json` ou `validation_error` com um item em `details` por campo inválido).
 */
export async function createAd(body: AdsCreateRequestType): Promise<CreateAdsResponseType> {
  const { data } = await api.post<CreateAdsResponseType>('/v1/ads', body)
  return data
}