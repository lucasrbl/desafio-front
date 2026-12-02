import type { AdsPaginationType, AdsType, ListAdsResponseType } from '@/types/ads'
import { makeAd } from '../makeAd'

export function makeListResponse(
  ads: AdsType[] = [makeAd()],
  pagination: Partial<AdsPaginationType> = {},
): ListAdsResponseType {
  return {
    data: ads,
    pagination: {
      page: 1,
      pageSize: 8,
      totalItems: ads.length,
      totalPages: ads.length > 0 ? 1 : 0,
      ...pagination,
    },
  }
}
