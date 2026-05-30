import { describe, it, expect } from 'vitest'
import { findCommissionRate } from '@/hooks/useTransactionCalc'
import type { Commission } from '@/types'

const commissions: Commission[] = [
  { id: '1', transactionType: 'Pago', userRole: 'Turista', rate: '2.50', validFrom: '2025-01-01' },
  { id: '2', transactionType: 'Pago', userRole: 'Anfitrion', rate: '1.80', validFrom: '2025-01-01' },
  { id: '3', transactionType: 'Pago', userRole: 'NegocioLocal', rate: '1.20', validFrom: '2025-01-01' },
  { id: '4', transactionType: 'Transferencia', userRole: 'Turista', rate: '3.00', validFrom: '2025-01-01' },
  { id: '5', transactionType: 'Transferencia', userRole: 'Anfitrion', rate: '2.20', validFrom: '2025-01-01' },
  { id: '6', transactionType: 'Transferencia', userRole: 'NegocioLocal', rate: '1.50', validFrom: '2025-01-01' },
  { id: '7', transactionType: 'Recarga', userRole: 'Turista', rate: '1.00', validFrom: '2025-01-01' },
  { id: '8', transactionType: 'Recarga', userRole: 'Anfitrion', rate: '0.80', validFrom: '2025-01-01' },
  { id: '9', transactionType: 'Recarga', userRole: 'NegocioLocal', rate: '0.50', validFrom: '2025-01-01' },
]

describe('findCommissionRate', () => {
  it('returns 2.50 for Pago/Turista', () => {
    expect(findCommissionRate('Pago', 'Turista', commissions)).toBe('2.50')
  })

  it('returns 1.80 for Pago/Anfitrion', () => {
    expect(findCommissionRate('Pago', 'Anfitrion', commissions)).toBe('1.80')
  })

  it('returns 1.20 for Pago/NegocioLocal', () => {
    expect(findCommissionRate('Pago', 'NegocioLocal', commissions)).toBe('1.20')
  })

  it('returns 3.00 for Transferencia/Turista', () => {
    expect(findCommissionRate('Transferencia', 'Turista', commissions)).toBe('3.00')
  })

  it('returns 2.20 for Transferencia/Anfitrion', () => {
    expect(findCommissionRate('Transferencia', 'Anfitrion', commissions)).toBe('2.20')
  })

  it('returns 1.50 for Transferencia/NegocioLocal', () => {
    expect(findCommissionRate('Transferencia', 'NegocioLocal', commissions)).toBe('1.50')
  })

  it('returns 1.00 for Recarga/Turista', () => {
    expect(findCommissionRate('Recarga', 'Turista', commissions)).toBe('1.00')
  })

  it('returns 0.80 for Recarga/Anfitrion', () => {
    expect(findCommissionRate('Recarga', 'Anfitrion', commissions)).toBe('0.80')
  })

  it('returns 0.50 for Recarga/NegocioLocal', () => {
    expect(findCommissionRate('Recarga', 'NegocioLocal', commissions)).toBe('0.50')
  })

  it('returns "1.80" for Pago/Anfitrion (unknown test)', () => {
    expect(findCommissionRate('Pago', 'Anfitrion' as any, commissions)).toBe('1.80')
  })
})
