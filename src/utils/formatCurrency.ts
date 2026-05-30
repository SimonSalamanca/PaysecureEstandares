import Decimal from 'decimal.js'

const CURRENCY_META: Record<string, { symbol: string; decimals: number; name: string; locale: string }> = {
  USD: { symbol: '$', decimals: 2, name: 'Dólar estadounidense', locale: 'en-US' },
  COP: { symbol: '$', decimals: 0, name: 'Peso colombiano', locale: 'es-CO' },
  EUR: { symbol: '€', decimals: 2, name: 'Euro', locale: 'de-DE' },
  MXN: { symbol: '$', decimals: 2, name: 'Peso mexicano', locale: 'es-MX' },
}

export function getCurrencyMeta(code: string): { symbol: string; decimals: number; name: string; locale: string } | undefined {
  return CURRENCY_META[code]
}

export function formatCurrency(amount: string | number, code: string = 'USD'): string {
  const meta = getCurrencyMeta(code)
  const decimal = new Decimal(amount)
  const decimals = meta?.decimals ?? 2
  return decimal.toFixed(decimals)
}

export function formatCurrencyDisplay(amount: string | number, code: string = 'USD'): string {
  const meta = getCurrencyMeta(code)
  if (!meta) return `${amount} ${code}`
  const decimal = new Decimal(amount)
  const value = decimal.toDecimalPlaces(meta.decimals, Decimal.ROUND_HALF_UP).toNumber()
  return new Intl.NumberFormat(meta.locale, {
    style: 'currency',
    currency: code,
    minimumFractionDigits: meta.decimals,
    maximumFractionDigits: meta.decimals,
  }).format(value)
}
