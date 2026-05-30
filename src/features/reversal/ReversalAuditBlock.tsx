import { Card, CardContent } from '@/components/ui/card'
import { StatusBadge } from '@/components/ui/StatusBadge'
import type { ReversalResult, Transaction } from '@/types'

interface ReversalAuditBlockProps {
  result: ReversalResult
  transaction: Transaction
}

export function ReversalAuditBlock({ result }: ReversalAuditBlockProps) {
  return (
    <Card className="border-blue-200 bg-blue-50">
      <CardContent className="pt-6 space-y-4">
        <h3 className="text-sm font-bold font-sora text-primary">Registro de Auditoría</h3>
        <div className="space-y-2 font-mono text-xs">
          <div className="flex justify-between">
            <span className="text-foreground-soft">ID Reverso</span>
            <span className="font-medium">{result.idReverso}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-foreground-soft">Transacción original</span>
            <span className="font-medium">{result.idTransaccionOriginal}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-foreground-soft">Responsable</span>
            <span className="font-medium">Sistema</span>
          </div>
          <div className="flex justify-between">
            <span className="text-foreground-soft">Timestamp</span>
            <span className="font-medium">
              {new Date(result.timestamp).toLocaleString('es-ES')}
            </span>
          </div>
        </div>
        <div className="flex justify-center">
          <StatusBadge status="revertido" />
        </div>
      </CardContent>
    </Card>
  )
}
