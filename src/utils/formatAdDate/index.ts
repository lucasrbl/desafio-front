import {
  addMonths,
  differenceInCalendarDays,
  differenceInCalendarMonths,
  format,
  isSameDay,
  parseISO,
} from 'date-fns'

const MONTHS_IN_YEAR = 12
const NUMBER_WORDS = ['', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze']

/**
 * Escreve a quantidade por extenso até onze (`"um"`, `"dois"`...); acima disso, em algarismos.
 */
function spellOut(amount: number): string {
  return NUMBER_WORDS[amount] ?? String(amount)
}

/**
 * Formata a data de criação de um anúncio em português:
 * `"Hoje, HH:mm"`, `"Ontem"`, `"Há N dias"` e, quando o intervalo fecha em meses ou anos
 * exatos (mesmo dia do mês), `"Há um mês"`, `"Há dois meses"`, `"Há um ano"`...
 *
 * @param isoDate - Data de criação em ISO 8601.
 * @param now - Data de referência; padrão é o momento atual.
 */
export function formatAdDate(isoDate: string, now = new Date()): string {
  const createdAt = parseISO(isoDate)
  const daysAgo = differenceInCalendarDays(now, createdAt)

  if (daysAgo <= 0) return `Hoje, ${format(createdAt, 'HH:mm')}`
  if (daysAgo === 1) return 'Ontem'

  const monthsAgo = differenceInCalendarMonths(now, createdAt)
  const isWholeMonths = isSameDay(addMonths(createdAt, monthsAgo), now)
  if (!isWholeMonths) return `Há ${daysAgo} dias`

  const yearsAgo = monthsAgo / MONTHS_IN_YEAR
  if (Number.isInteger(yearsAgo)) {
    return `Há ${spellOut(yearsAgo)} ${yearsAgo === 1 ? 'ano' : 'anos'}`
  }

  return `Há ${spellOut(monthsAgo)} ${monthsAgo === 1 ? 'mês' : 'meses'}`
}
