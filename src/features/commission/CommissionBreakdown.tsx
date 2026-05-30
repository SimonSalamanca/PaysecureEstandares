import { formatCurrencyDisplay } from '@/utils/formatCurrency'
import type { CalcResult } from '@/types'

interface CommissionBreakdownProps {
  result: CalcResult
  currency?: string
}

export function CommissionBreakdown({ result, currency = 'USD' }: CommissionBreakdownProps) {
  return (
    <div className="mt-6 space-y-3">
      <h4 className="text-sm font-medium text-foreground-soft">Desglose</h4>
      <div className="space-y-2 font-mono text-sm">
        <div className="flex justify-between">
          <span className="text-foreground-soft">Monto base</span>
          <span className="font-medium">{formatCurrencyDisplay(result.montoBase, currency)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-foreground-soft">Tasa ({result.tasaComision}%)</span>
          <span className="font-medium">{result.tasaComision}%</span>
        </div>
        <div className="flex justify-between">
          <span className="text-foreground-soft">Comisión</span>
          <span className="font-medium text-orange-600">{formatCurrencyDisplay(result.comision, currency)}</span>
        </div>
        <div className="border-t border-border pt-2 flex justify-between">
          <span className="font-semibold">Total con comisión</span>
          <span className="font-bold">{formatCurrencyDisplay(result.total, currency)}</span>
        </div>
      </div>
    </div>
  )
}
