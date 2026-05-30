import { describe, it, expect } from 'vitest'
import { calculateComision, calculateImpuesto, calculateTotal, roundTo, toDecimal } from '@/utils/decimal'
import Decimal from 'decimal.js'

describe('Decimal.js utilities (backend)', () => {
  it('calculateComision: 150 * 2.50% = 3.75', () => {
    expect(calculateComision(toDecimal('150'), '2.50').toString()).toBe('3.75')
  })

  it('calculateImpuesto: (150 + 3.75) * 15% = 23.0625', () => {
    const r = calculateImpuesto(toDecimal('150'), toDecimal('3.75'), '15.00')
    expect(r.toString()).toBe('23.0625')
  })

  it('calculateTotal: 150 + 3.75 + 23.0625 = 176.8125', () => {
    const r = calculateTotal(toDecimal('150'), toDecimal('3.75'), toDecimal('23.0625'))
    expect(r.toString()).toBe('176.8125')
  })

  it('roundTo: 176.8125 → 176.81', () => {
    expect(roundTo(toDecimal('176.8125'), 2).toString()).toBe('176.81')
  })

  it('roundTo: 176.8150 → 176.82 (ROUND_HALF_UP)', () => {
    expect(roundTo(toDecimal('176.8150'), 2).toString()).toBe('176.82')
  })

  it('handles zero commission', () => {
    expect(calculateComision(toDecimal('0'), '2.50').toString()).toBe('0')
  })

  it('large number without precision loss', () => {
    const montoBase = toDecimal('999999.99')
    const comision = calculateComision(montoBase, '1.20')
    expect(comision.toString()).toBe('11999.99988')
    expect(roundTo(comision, 2).toString()).toBe('12000')
  })

  it('full calculation: sum of rounded parts equals rounded total', () => {
    const base = toDecimal('150.00')
    const comision = calculateComision(base, '2.50')
    const impuesto = calculateImpuesto(base, comision, '15.00')

    const baseR = roundTo(base, 2)
    const comisionR = roundTo(comision, 2)
    const impuestoR = roundTo(impuesto, 2)
    const totalFromParts = baseR.add(comisionR).add(impuestoR)

    expect(baseR.toFixed(2)).toBe('150.00')
    expect(comisionR.toFixed(2)).toBe('3.75')
    expect(impuestoR.toFixed(2)).toBe('23.06')
    expect(totalFromParts.toFixed(2)).toBe('176.81')
    expect(totalFromParts.toString()).toBe(roundTo(calculateTotal(base, comision, impuesto), 2).toString())
  })

  it('rounding consistency: 10.03 with 1.23% commission and 15% tax', () => {
    const base = toDecimal('10.03')
    const comision = calculateComision(base, '1.23')
    const impuesto = calculateImpuesto(base, comision, '15.00')

    const baseR = roundTo(base, 2)
    const comisionR = roundTo(comision, 2)
    const impuestoR = roundTo(impuesto, 2)
    const totalFromParts = baseR.add(comisionR).add(impuestoR)

    const totalDirect = roundTo(calculateTotal(base, comision, impuesto), 2)

    expect(baseR.toFixed(2)).toBe('10.03')
    expect(comisionR.toFixed(2)).toBe('0.12')
    expect(impuestoR.toFixed(2)).toBe('1.52')
    expect(totalFromParts.toFixed(2)).toBe('11.67')
    expect(totalDirect.toFixed(2)).toBe('11.68')
    expect(totalFromParts.toString()).not.toBe(totalDirect.toString())
  })

  it('rounding consistency: 500.00 Transferencia/Anfitrion matches seed', () => {
    const base = toDecimal('500.00')
    const comision = calculateComision(base, '2.20')
    const impuesto = calculateImpuesto(base, comision, '15.00')

    const baseR = roundTo(base, 2)
    const comisionR = roundTo(comision, 2)
    const impuestoR = roundTo(impuesto, 2)
    const totalFromParts = baseR.add(comisionR).add(impuestoR)

    expect(comisionR.toFixed(2)).toBe('11.00')
    expect(impuestoR.toFixed(2)).toBe('76.65')
    expect(totalFromParts.toFixed(2)).toBe('587.65')
  })

  it('exchange rate: fromRate / toRate formula', () => {
    const usdRate = new Decimal('1.000000')
    const copRate = new Decimal('0.000241')
    const tasa = usdRate.div(copRate)
    const monto = new Decimal('100')
    const expected = monto.mul(tasa).toDecimalPlaces(0, Decimal.ROUND_HALF_UP)
    expect(expected.toString()).toBe('414938')
  })

  it('exchange rate: EUR to COP', () => {
    const eurRate = new Decimal('1.083200')
    const copRate = new Decimal('0.000241')
    const tasa = eurRate.div(copRate)
    const monto = new Decimal('100')
    const expected = monto.mul(tasa).toDecimalPlaces(0, Decimal.ROUND_HALF_UP)
    expect(expected.toString()).toBe('449461')
  })

  it('exchange rate: USD to EUR', () => {
    const usdRate = new Decimal('1.000000')
    const eurRate = new Decimal('1.083200')
    const tasa = usdRate.div(eurRate)
    const monto = new Decimal('1000')
    const expected = monto.mul(tasa).toDecimalPlaces(2, Decimal.ROUND_HALF_UP)
    expect(expected.toString()).toBe('923.19')
  })

  it('partial reversal proportion with edge rounding', () => {
    const base = new Decimal('10.03')
    const tasaComision = '1.23'
    const comisionRaw = calculateComision(base, tasaComision)
    const impuestoRaw = calculateImpuesto(base, comisionRaw, '15.00')

    const montoADevolver = new Decimal('5.00')
    const proporcion = montoADevolver.div(base)

    const comisionDevuelta = roundTo(comisionRaw.mul(proporcion), 2)
    const impuestoDevuelto = roundTo(impuestoRaw.mul(proporcion), 2)

    expect(comisionDevuelta.toString()).toBe('0.06')
    expect(impuestoDevuelto.toString()).toBe('0.76')
  })

  it('zero montoBase is allowed for commission calc', () => {
    expect(calculateComision(toDecimal('0'), '2.50').toString()).toBe('0')
  })

  it('very small monto', () => {
    const base = toDecimal('0.01')
    const comision = calculateComision(base, '2.50')
    expect(roundTo(comision, 2).toString()).toBe('0')
  })
})
