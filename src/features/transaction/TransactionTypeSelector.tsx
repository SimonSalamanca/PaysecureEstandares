import type { TransactionType } from '@/types'
import { cn } from '@/lib/utils'

const transactionTypes: TransactionType[] = ['Pago', 'Transferencia', 'Recarga']

interface TransactionTypeSelectorProps {
  value: TransactionType
  onChange: (type: TransactionType) => void
}

export function TransactionTypeSelector({ value, onChange }: TransactionTypeSelectorProps) {
  return (
    <div>
      <label className="text-sm font-medium text-foreground-soft block mb-2">
        Tipo de transacción
      </label>
      <div className="flex gap-2">
        {transactionTypes.map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => onChange(type)}
            className={cn(
              'flex-1 px-4 py-2.5 rounded-xl text-sm font-medium border transition-all duration-150',
              value === type
                ? 'bg-[#1F3864] text-white border-[#1F3864]'
                : 'bg-white text-foreground border-border hover:border-[#1F3864]/30'
            )}
          >
            {type}
          </button>
        ))}
      </div>
    </div>
  )
}
