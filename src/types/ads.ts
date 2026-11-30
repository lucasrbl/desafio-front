export type AdsType = {
  id: string
  title: string
  description: string
  price: number
  /** `id` da categoria do anúncio. */
  category: string
  imageUrl: string
  /** `null` quando o anúncio foi criado sem localização. */
  location: string | null
  /** Data de criação no formato ISO 8601. */
  createdAt: string
}

export type AdsPaginationType = {
  page: number
  pageSize: number
  totalItems: number
  /** Total real de páginas (`0` quando não há nenhum item). */
  totalPages: number
}

export type ListAdsResponseType = {
  /** Anúncios da página (`[]` sem resultados ou com `page` além da última). */
  data: AdsType[]
  pagination: AdsPaginationType
}

export type AdsErrorDetailsType = {
  field: string
  message: string
}

export type AdsCreateRequestType = {
  title: string
  description: string
  price: number
  category: string
  imageUrl: string
}

export type CreateAdsResponseType = AdsType

export type AdsErrorResponseType = {
  error: 'validation_error' | 'invalid_json'
  details?: AdsErrorDetailsType[]
}

export type AdsFormValuesType = {
  title: string
  description: string
  price: string
  category: string
  imageUrl: string
}

export type AdsFormErrorsType = Partial<Record<keyof AdsFormValuesType, string>>
