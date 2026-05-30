import { describe, it, expect } from 'vitest'
import Decimal from 'decimal.js'
import { toDecimal, calculateComision, calculateImpuesto, calculateTotal, roundTo } from '@/utils/decimal'

describe('decimal utilities', () => {
  it('toDecimal creates Decimal from string', () => {
    const d = toDecimal('150.00')
    expect(d).toBeInstanceOf(Decimal)
    expect(d.toString()).toBe('150')
  })

  it('calculateComision: 150.00 at 2.50% = 3.75', () => {
    const base = toDecimal('150.00')
    const comision = calculateComision(base, '2.50')
    expect(comision.toString()).toBe('3.75')
  })

  it('calculateComision: 500.00 at 1.80% = 9.00', () => {
    const base = toDecimal('500.00')
    const comision = calculateComision(base, '1.80')
    expect(comision.toString()).toBe('9')
  })

  it('calculateImpuesto: (150 + 3.75) at 15% = 23.0625', () => {
    const base = toDecimal('150.00')
    const comision = toDecimal('3.75')
    const impuesto = calculateImpuesto(base, comision, '15.00')
    expect(impuesto.toString()).toBe('23.0625')
  })

  it('calculateTotal: 150 + 3.75 + 23.0625 = 176.8125', () => {
    const base = toDecimal('150.00')
    const comision = toDecimal('3.75')
    const impuesto = toDecimal('23.0625')
    const total = calculateTotal(base, comision, impuesto)
    expect(total.toString()).toBe('176.8125')
  })

  it('roundTo: 176.8125 → 176.81 with ROUND_HALF_UP', () => {
    const total = toDecimal('176.8125')
    const rounded = roundTo(total, 2)
    expect(rounded.toString()).toBe('176.81')
  })

  it('roundTo: 176.8150 → 176.82 with ROUND_HALF_UP', () => {
    const total = toDecimal('176.8150')
    const rounded = roundTo(total, 2)
    expect(rounded.toString()).toBe('176.82')
  })

  it('complex calculation matching spec: montoBase=150, tasaComision=2.50, tasaImpuesto=15', () => {
    const montoBase = toDecimal('150.00')
    const comision = calculateComision(montoBase, '2.50')
    const impuesto = calculateImpuesto(montoBase, comision, '15.00')
    const total = calculateTotal(montoBase, comision, impuesto)
    expect(roundTo(comision, 2).toString()).toBe('3.75')
    expect(roundTo(impuesto, 2).toString()).toBe('23.06')
    expect(roundTo(total, 2).toString()).toBe('176.81')
  })

  it('handles zero gracefully', () => {
    const base = toDecimal('0')
    const comision = calculateComision(base, '2.50')
    expect(comision.toString()).toBe('0')
  })

  it('handles large numbers without precision loss', () => {
    const montoBase = toDecimal('999999.99')
    const comision = calculateComision(montoBase, '1.20')
    expect(comision.toString()).toBe('11999.99988')
    expect(roundTo(comision, 2).toString()).toBe('12000')
  })
})
