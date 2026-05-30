import { formatCurrencyDisplay } from '@/utils/formatCurrency'

interface ConversionResultProps {
  value: string
  currency: string
}

export function ConversionResult({ value, currency }: ConversionResultProps) {
  return (
    <div className="result-block text-center font-mono mt-4 card-entry">
      <p className="text-sm text-foreground-soft mb-1">Resultado en {currency}</p>
      <span className="text-4xl font-medium">{formatCurrencyDisplay(value, currency)}</span>
    </div>
  )
}
