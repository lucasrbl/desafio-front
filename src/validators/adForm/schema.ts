import { z } from 'zod'
import type { AdsCreateRequestType, AdsFormValuesType } from '@/types/ads'

export const AD_TITLE_MIN_LENGTH = 10
export const AD_TITLE_MAX_LENGTH = 100
export const AD_DESCRIPTION_MAX_LENGTH = 2000

const PRICE_PATTERN = /^\d+([.,]\d+)?$/
const HTTP_PROTOCOL_PATTERN = /^https?$/

const TITLE_LENGTH_MESSAGE = `O título deve ter entre ${AD_TITLE_MIN_LENGTH} e ${AD_TITLE_MAX_LENGTH} caracteres.`
const PRICE_MESSAGE = 'O preço deve ser um número maior que zero.'

export const adFormSchema = z.object({
  title: z.string().trim().min(AD_TITLE_MIN_LENGTH, TITLE_LENGTH_MESSAGE).max(AD_TITLE_MAX_LENGTH, TITLE_LENGTH_MESSAGE),
  description: z
    .string()
    .trim()
    .min(1, 'Informe a descrição do anúncio.')
    .max(
      AD_DESCRIPTION_MAX_LENGTH,
      `A descrição deve ter no máximo ${AD_DESCRIPTION_MAX_LENGTH} caracteres.`,
    ),
  price: z
    .string()
    .trim()
    .min(1, 'Informe o preço do anúncio.')
    .regex(PRICE_PATTERN, PRICE_MESSAGE)
    .transform((price) => Number(price.replace(',', '.')))
    .pipe(z.number().gt(0, PRICE_MESSAGE)),
  category: z.string().min(1, 'Selecione uma categoria.'),
  imageUrl: z
    .string()
    .trim()
    .min(1, 'Informe a URL da imagem.')
    .pipe(
      z.url({
        protocol: HTTP_PROTOCOL_PATTERN,
        error: 'Informe uma URL válida começando com http:// ou https://.',
      }),
    ),
}) satisfies z.ZodType<AdsCreateRequestType, AdsFormValuesType>
