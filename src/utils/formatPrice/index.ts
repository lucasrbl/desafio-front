const formatter = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

/**
 * Formata um valor em reais. Ex: `1250` vira `"R$ 1.250,00"`.
 *
 * @param value - Valor numérico.
 * @returns O texto formatado como moeda (BRL).
 */
export function formatPrice(value: number): string {
  return formatter.format(value)
}
