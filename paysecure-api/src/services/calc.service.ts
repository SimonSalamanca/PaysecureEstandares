import Decimal from 'decimal.js'
import { eq, and } from 'drizzle-orm'
import {
  toDecimal, calculateComision, calculateImpuesto, calculateTotal, roundTo,
} from '@/utils/decimal'
import { getDb } from '@/db'
import { commissions, currencies, transactions } from '@/db/schema'
import type { CalcResult, TransactionType, UserRole } from '@/types'

const TASA_IMPUESTO = '15.00'

export class CalcMismatchError extends Error {
  public serverTotal: string
  constructor(serverTotal: string) {
    super('Cálculo del frontend no coincide con el servidor')
    this.name = 'CalcMismatchError'
    this.serverTotal = serverTotal
  }
}

export async function findCommissionRate(type: TransactionType, role: UserRole): Promise<string> {
  const db = getDb()
  const result = await db
    .select({ rate: commissions.rate })
    .from(commissions)
    .where(and(
      eq(commissions.transactionType, type),
      eq(commissions.userRole, role),
    ))
    .limit(1)
  return result[0]?.rate ?? '0'
}

export async function calculateTransaction(
  montoBase: string,
  transactionType: TransactionType,
  userRole: UserRole,
  frontendTotal?: string,
): Promise<{ result: CalcResult; verified: boolean }> {
  const base = toDecimal(montoBase)
  const tasaComision = await findCommissionRate(transactionType, userRole)
  const tasaImpuesto = TASA_IMPUESTO

  const baseRounded = roundTo(base, 2)
  const comision = calculateComision(base, tasaComision)
  const comisionRounded = roundTo(comision, 2)
  const impuesto = calculateImpuesto(base, comision, tasaImpuesto)
  const impuestoRounded = roundTo(impuesto, 2)
  const total = baseRounded.add(comisionRounded).add(impuestoRounded)

  const result: CalcResult = {
    montoBase: baseRounded.toString(),
    comision: comisionRounded.toString(),
    impuesto: impuestoRounded.toString(),
    total: total.toString(),
    tasaComision,
    tasaImpuesto,
  }

  let verified = true
  if (frontendTotal) {
    const serverDecimal = toDecimal(result.total)
    const frontendDecimal = toDecimal(frontendTotal)
    const diff = serverDecimal.sub(frontendDecimal).abs()
    if (diff.gt('0.01')) {
      throw new CalcMismatchError(result.total)
    }
    verified = diff.isZero()
  }

  return { result, verified }
}

export async function calculateExchange(
  monto: string,
  fromCurrency: string,
  toCurrency: string,
): Promise<{ resultado: string; tasa: string; timestamp: string }> {
  const db = getDb()

  const [from] = await db
    .select().from(currencies)
    .where(eq(currencies.code, fromCurrency))
    .limit(1)

  const [to] = await db
    .select().from(currencies)
    .where(eq(currencies.code, toCurrency))
    .limit(1)

  if (!from || !to) {
    throw new Error('Divisa no encontrada')
  }

  const fromRate = new Decimal(from.rateToBase)
  const toRate = new Decimal(to.rateToBase)
  const tasa = fromRate.div(toRate)
  const montoDecimal = new Decimal(monto)
  const rawResult = montoDecimal.mul(tasa)
  const result = rawResult.toDecimalPlaces(to.decimals, Decimal.ROUND_HALF_UP)

  const timestamp = new Date().toISOString()

  return { resultado: result.toString(), tasa: tasa.toFixed(6), timestamp }
}

export async function calculateReversal(
  transactionId: string,
  isPartial: boolean,
  montoADevolver?: string,
): Promise<{
  idReverso: string
  idTransaccionOriginal: string
  montoDevuelto: string
  comisionDevuelta: string
  impuestoDevuelto: string
  timestamp: string
}> {
  const db = getDb()

  const [tx] = await db
    .select()
    .from(transactions)
    .where(eq(transactions.id, transactionId))
    .limit(1)

  if (!tx) throw new Error('Transacción no encontrada')
  if (!tx.reversalEligible) throw new Error('Transacción no elegible para reverso')

  const idReverso = `REV-${tx.id}-${Date.now()}`
  const timestamp = new Date().toISOString()

  if (!isPartial) {
    return {
      idReverso, idTransaccionOriginal: tx.id,
      montoDevuelto: tx.total, comisionDevuelta: tx.comision, impuestoDevuelto: tx.impuesto,
      timestamp,
    }
  }

  if (!montoADevolver) throw new Error('Monto a devolver requerido para reverso parcial')
  const montoDevolver = new Decimal(montoADevolver)
  if (!montoDevolver.isPositive() || montoDevolver.isZero()) {
    throw new Error('Monto a devolver inválido')
  }

  const montoOriginal = new Decimal(tx.montoBase)

  const tasaComision = await findCommissionRate(tx.type as TransactionType, tx.userRole as UserRole)
  const comisionRaw = calculateComision(montoOriginal, tasaComision)
  const impuestoRaw = calculateImpuesto(montoOriginal, comisionRaw, TASA_IMPUESTO)

  const proporcion = montoDevolver.div(montoOriginal)

  const montoDevuelto = roundTo(montoDevolver, 2)
  const comisionDevuelta = roundTo(comisionRaw.mul(proporcion), 2)
  const impuestoDevuelto = roundTo(impuestoRaw.mul(proporcion), 2)

  return {
    idReverso, idTransaccionOriginal: tx.id,
    montoDevuelto: montoDevuelto.toString(),
    comisionDevuelta: comisionDevuelta.toString(),
    impuestoDevuelto: impuestoDevuelto.toString(),
    timestamp,
  }
}
