import { cn } from '@/lib/utils'

interface ReversalTypeSelectorProps {
  isPartial: boolean
  onChange: (isPartial: boolean) => void
}

export function ReversalTypeSelector({ isPartial, onChange }: ReversalTypeSelectorProps) {
  return (
    <div>
      <label className="text-sm font-medium text-foreground-soft block mb-2">
        Tipo de reverso
      </label>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => onChange(false)}
          className={cn(
            'flex-1 px-4 py-2.5 rounded-xl text-sm font-medium border transition-all duration-150',
            !isPartial
              ? 'bg-[#1F3864] text-white border-[#1F3864]'
              : 'bg-white text-foreground border-border hover:border-[#1F3864]/30'
          )}
        >
          Total
        </button>
        <button
          type="button"
          onClick={() => onChange(true)}
          className={cn(
            'flex-1 px-4 py-2.5 rounded-xl text-sm font-medium border transition-all duration-150',
            isPartial
              ? 'bg-[#1F3864] text-white border-[#1F3864]'
              : 'bg-white text-foreground border-border hover:border-[#1F3864]/30'
          )}
        >
          Parcial
        </button>
      </div>
    </div>
  )
}
