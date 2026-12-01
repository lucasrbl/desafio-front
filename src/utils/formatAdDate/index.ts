import { differenceInCalendarDays, format, parseISO } from 'date-fns'

/**
 * Formata a data de criação de um anúncio em português:
 * `"Hoje, HH:mm"`, `"Ontem"` ou `"Há N dias"`.
 *
 * @param isoDate - Data de criação em ISO 8601.
 * @param now - Data de referência; padrão é o momento atual.
 * @returns O texto relativo.
 */
export function formatAdDate(isoDate: string, now = new Date()): string {
  const createdAt = parseISO(isoDate)
  const daysAgo = differenceInCalendarDays(now, createdAt)

  if (daysAgo <= 0) return `Hoje, ${format(createdAt, 'HH:mm')}`
  if (daysAgo === 1) return 'Ontem'

  return `Há ${daysAgo} dias`
}
