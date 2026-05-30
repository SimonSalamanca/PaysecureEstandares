import { useMemo } from 'react'
import Decimal from 'decimal.js'
import { calculateComision, calculateImpuesto, calculateTotal, roundTo } from '@/utils/decimal'
import type { CalcResult, TransactionType, UserRole, Commission } from '@/types'

const TASA_IMPUESTO = '15.00'

export function findCommissionRate(
  type: TransactionType,
  role: UserRole,
  commissions: Commission[],
): string {
  const found = commissions.find(
    (c) => c.transactionType === type && c.userRole === role
  )
  return found?.rate ?? '0'
}

export function useTransactionCalc(
  montoBase: string,
  transactionType: TransactionType,
  userRole: UserRole,
  commissions: Commission[],
): CalcResult | null {
  return useMemo(() => {
    if (!montoBase) return null

    let base: Decimal
    try {
      base = new Decimal(montoBase)
    } catch {
      return null
    }
    if (!base.isPositive() || base.isZero()) return null

    const tasaComision = findCommissionRate(transactionType, userRole, commissions)
    const tasaImpuesto = TASA_IMPUESTO

    const comision = calculateComision(base, tasaComision)
    const impuesto = calculateImpuesto(base, comision, tasaImpuesto)
    const total = calculateTotal(base, comision, impuesto)

    return {
      id: '',
      montoBase: roundTo(base, 2).toString(),
      comision: roundTo(comision, 2).toString(),
      impuesto: roundTo(impuesto, 2).toString(),
      total: roundTo(total, 2).toString(),
      tasaComision,
      tasaImpuesto,
    }
  }, [montoBase, transactionType, userRole, commissions])
}
