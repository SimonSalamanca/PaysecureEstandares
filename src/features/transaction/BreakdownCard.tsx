import { Card, CardContent } from '@/components/ui/card'
import { formatCurrencyDisplay } from '@/utils/formatCurrency'
import type { CalcResult } from '@/types'

interface BreakdownCardProps {
  result: CalcResult
  currency?: string
}

export function BreakdownCard({ result, currency = 'USD' }: BreakdownCardProps) {
  return (
    <Card>
      <CardContent className="space-y-3 pt-6">
        <h3 className="text-sm font-medium text-foreground-soft">Desglose</h3>
        <div className="space-y-2 font-mono text-sm">
          <div className="flex justify-between">
            <span className="text-foreground-soft">Monto base</span>
            <span className="font-medium">{formatCurrencyDisplay(result.montoBase, currency)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-foreground-soft">Comisión ({result.tasaComision}%)</span>
            <span className="font-medium text-orange-600">{formatCurrencyDisplay(result.comision, currency)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-foreground-soft">Impuesto ({result.tasaImpuesto}%)</span>
            <span className="font-medium text-orange-600">{formatCurrencyDisplay(result.impuesto, currency)}</span>
          </div>
          <div className="border-t border-border pt-2 flex justify-between">
            <span className="font-semibold">Total</span>
            <span className="font-bold text-lg">{formatCurrencyDisplay(result.total, currency)}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
