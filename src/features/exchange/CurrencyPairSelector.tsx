import { ArrowRightLeft } from 'lucide-react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { Currency } from '@/types'

interface CurrencyPairSelectorProps {
  fromCurrency: string
  toCurrency: string
  onFromChange: (value: string) => void
  onToChange: (value: string) => void
  onSwap: () => void
  currencies: Currency[]
}

export function CurrencyPairSelector({
  fromCurrency,
  toCurrency,
  onFromChange,
  onToChange,
  onSwap,
  currencies,
}: CurrencyPairSelectorProps) {
  return (
    <div className="grid grid-cols-[1fr_auto_1fr] gap-3 items-end">
      <div>
        <label className="text-sm font-medium text-foreground-soft block mb-2">Desde</label>
        <Select value={fromCurrency} onValueChange={onFromChange}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {currencies.map((c) => (
              <SelectItem key={c.code} value={c.code}>
                {c.code} — {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <button
        type="button"
        onClick={onSwap}
        className="p-2.5 rounded-xl border border-border hover:bg-gray-50 transition-colors mb-0.5"
      >
        <ArrowRightLeft className="w-5 h-5 text-foreground-soft" />
      </button>

      <div>
        <label className="text-sm font-medium text-foreground-soft block mb-2">Hacia</label>
        <Select value={toCurrency} onValueChange={onToChange}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {currencies.map((c) => (
              <SelectItem key={c.code} value={c.code}>
                {c.code} — {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  )
}
