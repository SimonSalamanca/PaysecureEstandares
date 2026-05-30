interface ExchangeRateDisplayProps {
  fromCurrency: string
  toCurrency: string
  tasa: string
}

export function ExchangeRateDisplay({ fromCurrency, toCurrency, tasa }: ExchangeRateDisplayProps) {
  return (
    <div className="p-4 rounded-xl bg-surface border border-border">
      <p className="text-sm font-mono text-foreground-soft text-center">
        1 {fromCurrency} = {tasa} {toCurrency}
      </p>
    </div>
  )
}
