import { describe, it, expect } from 'vitest'
import { montoSchema, transactionSchema, exchangeSchema } from '@/utils/schemas'

describe('montoSchema', () => {
  it('accepts valid positive number', () => {
    expect(montoSchema.safeParse('150.00').success).toBe(true)
  })

  it('accepts integer', () => {
    expect(montoSchema.safeParse('100').success).toBe(true)
  })

  it('accepts 1 decimal', () => {
    expect(montoSchema.safeParse('99.5').success).toBe(true)
  })

  it('accepts 2 decimals', () => {
    expect(montoSchema.safeParse('0.01').success).toBe(true)
  })

  it('rejects empty string', () => {
    expect(montoSchema.safeParse('').success).toBe(false)
  })

  it('rejects negative', () => {
    const result = montoSchema.safeParse('-50')
    expect(result.success).toBe(false)
  })

  it('rejects zero', () => {
    const result = montoSchema.safeParse('0')
    expect(result.success).toBe(false)
  })

  it('rejects more than 2 decimals', () => {
    const result = montoSchema.safeParse('100.123')
    expect(result.success).toBe(false)
  })

  it('rejects non-numeric', () => {
    const result = montoSchema.safeParse('abc')
    expect(result.success).toBe(false)
  })

  it('rejects multiple dots', () => {
    const result = montoSchema.safeParse('100.00.00')
    expect(result.success).toBe(false)
  })
})

describe('transactionSchema', () => {
  it('accepts valid transaction', () => {
    const result = transactionSchema.safeParse({
      montoBase: '150.00',
      transactionType: 'Pago',
      userRole: 'Turista',
    })
    expect(result.success).toBe(true)
  })

  it('rejects invalid transaction type', () => {
    const result = transactionSchema.safeParse({
      montoBase: '150.00',
      transactionType: 'Invalido',
      userRole: 'Turista',
    })
    expect(result.success).toBe(false)
  })
})

describe('exchangeSchema', () => {
  it('accepts valid exchange', () => {
    const result = exchangeSchema.safeParse({
      monto: '100.00',
      fromCurrency: 'USD',
      toCurrency: 'COP',
    })
    expect(result.success).toBe(true)
  })
})
