import type { AdsErrorDetailsType } from '@/types/ads'

export const apiValidationDetails = {
  invalidPage: { field: 'page', message: 'page must be a positive integer' },
  pageSizeTooBig: { field: 'pageSize', message: 'pageSize must be at most 50' },
  invalidTitle: { field: 'title', message: 'title must have between 10 and 100 characters' },
  invalidPrice: { field: 'price', message: 'price must be a number greater than zero' },
  invalidCategory: {
    field: 'category',
    message:
      'category must be one of: eletronicos, casa-decoracao, veiculos, esportes, moda, instrumentos-musicais',
  },
  invalidImageUrl: { field: 'imageUrl', message: 'imageUrl must be a valid http(s) URL' },
} satisfies Record<string, AdsErrorDetailsType>
