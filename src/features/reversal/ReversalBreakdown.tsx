import { Card, CardContent } from '@/components/ui/card'
import { formatCurrencyDisplay } from '@/utils/formatCurrency'
import type { ReversalResult } from '@/types'

interface ReversalBreakdownProps {
  result: ReversalResult
  currency: string
}

export function ReversalBreakdown({ result, currency }: ReversalBreakdownProps) {
  return (
    <Card>
      <CardContent className="space-y-3 pt-6">
        <h3 className="text-sm font-medium text-foreground-soft">Desglose del Reverso</h3>
        <div className="space-y-2 font-mono text-sm">
          <div className="flex justify-between">
            <span className="text-foreground-soft">Principal</span>
            <span className="font-medium">{formatCurrencyDisplay(result.montoDevuelto, currency)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-foreground-soft">Comisión</span>
            <span className="font-medium">{formatCurrencyDisplay(result.comisionDevuelta, currency)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-foreground-soft">Impuesto</span>
            <span className="font-medium">{formatCurrencyDisplay(result.impuestoDevuelto, currency)}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
