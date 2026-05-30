import { useMemo } from 'react'
import Decimal from 'decimal.js'
import { roundTo } from '@/utils/decimal'
import type { Transaction, ReversalResult } from '@/types'

export function useReversalCalc(
  transaction: Transaction | null,
  montoADevolver: string,
  isPartial: boolean
): ReversalResult | null {
  return useMemo(() => {
    if (!transaction) return null

    const idReverso = `REV-${transaction.id}-${Date.now()}`
    const now = new Date().toISOString()

    if (!isPartial) {
      return {
        idReverso,
        idTransaccionOriginal: transaction.id,
        montoDevuelto: transaction.total,
        comisionDevuelta: transaction.comision,
        impuestoDevuelto: transaction.impuesto,
        timestamp: now,
      }
    }

    if (!montoADevolver) return null
    let montoDevolver: Decimal
    try {
      montoDevolver = new Decimal(montoADevolver)
    } catch {
      return null
    }
    if (!montoDevolver.isPositive() || montoDevolver.isZero()) return null

    const montoOriginal = new Decimal(transaction.montoBase)
    const proporcion = montoDevolver.div(montoOriginal)

    const comisionOriginal = new Decimal(transaction.comision)
    const impuestoOriginal = new Decimal(transaction.impuesto)

    const montoDevuelto = roundTo(montoDevolver, 2)
    const comisionDevuelta = roundTo(comisionOriginal.mul(proporcion), 2)
    const impuestoDevuelto = roundTo(impuestoOriginal.mul(proporcion), 2)

    return {
      idReverso,
      idTransaccionOriginal: transaction.id,
      montoDevuelto: montoDevuelto.toString(),
      comisionDevuelta: comisionDevuelta.toString(),
      impuestoDevuelto: impuestoDevuelto.toString(),
      timestamp: now,
    }
  }, [transaction, montoADevolver, isPartial])
}
