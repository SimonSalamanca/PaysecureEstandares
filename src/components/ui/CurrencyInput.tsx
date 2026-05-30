import { cn } from '@/lib/utils'
import { Input } from './input'
import { getCurrencyMeta } from '@/utils/formatCurrency'

interface CurrencyInputProps {
  value: string
  onChange: (value: string) => void
  currency?: string
  label?: string
  placeholder?: string
  className?: string
  error?: string
  disabled?: boolean
}

export function CurrencyInput({
  value,
  onChange,
  currency = 'USD',
  label,
  placeholder = '0.00',
  className,
  error,
  disabled,
}: CurrencyInputProps) {
  const cur = getCurrencyMeta(currency)
  const symbol = cur?.symbol ?? '$'

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/[^0-9.]/g, '')
    if ((raw.match(/\./g) || []).length > 1) return
    onChange(raw)
  }

  return (
    <div className={cn('space-y-1.5', className)}>
      {label && (
        <label className="text-sm font-medium text-foreground-soft">{label}</label>
      )}
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-lg font-mono text-foreground-soft pointer-events-none">
          {symbol}
        </span>
        <Input
          type="text"
          inputMode="decimal"
          value={value}
          onChange={handleChange}
          placeholder={placeholder}
          disabled={disabled}
          className={cn(
            'pl-10 text-lg font-mono',
            error && 'border-error focus-visible:ring-error/20 focus-visible:border-error'
          )}
        />
      </div>
      {error && (
        <p className="text-xs text-error font-medium">{error}</p>
      )}
    </div>
  )
}
