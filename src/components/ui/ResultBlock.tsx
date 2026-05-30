import { cn } from '@/lib/utils'
import { formatCurrencyDisplay } from '@/utils/formatCurrency'

interface ResultBlockProps {
  value: string
  currency?: string
  label?: string
  className?: string
}

export function ResultBlock({ value, currency = 'USD', label, className }: ResultBlockProps) {
  return (
    <div className={cn('card-entry', className)}>
      {label && (
        <p className="text-sm font-medium text-foreground-soft mb-2">{label}</p>
      )}
      <div className="result-block text-center font-mono">
        <span className="text-4xl font-medium">{formatCurrencyDisplay(value, currency)}</span>
      </div>
    </div>
  )
}
