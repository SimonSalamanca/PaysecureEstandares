import Decimal from 'decimal.js'

Decimal.set({ rounding: Decimal.ROUND_HALF_UP })

export function toDecimal(value: string | number): Decimal {
  return new Decimal(value)
}

export function calculateComision(montoBase: Decimal, tasa: string): Decimal {
  return montoBase.mul(toDecimal(tasa)).div(100)
}

export function calculateImpuesto(montoBase: Decimal, comision: Decimal, tasa: string): Decimal {
  return montoBase.add(comision).mul(toDecimal(tasa)).div(100)
}

export function calculateTotal(montoBase: Decimal, comision: Decimal, impuesto: Decimal): Decimal {
  return montoBase.add(comision).add(impuesto)
}

export function roundTo(value: Decimal, places: number): Decimal {
  return value.toDecimalPlaces(places, Decimal.ROUND_HALF_UP)
}

// validateMonto removed — unused
