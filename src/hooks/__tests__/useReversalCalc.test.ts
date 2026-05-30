import { describe, it, expect } from 'vitest'
import { useReversalCalc } from '@/hooks/useReversalCalc'
import { renderHook } from '@testing-library/react'
import type { Transaction } from '@/types'

const tx: Transaction = {
  id: 'TX001',
  status: 'exitoso',
  type: 'Pago',
  userRole: 'Turista',
  montoBase: '150.00',
  comision: '3.75',
  impuesto: '23.06',
  total: '176.81',
  currency: 'USD',
  createdAt: '2026-05-01T10:30:00Z',
  reversalEligible: true,
}

describe('useReversalCalc', () => {
  it('returns full amounts for total reversal', () => {
    const { result } = renderHook(() => useReversalCalc(tx, '', false))
    expect(result.current).not.toBeNull()
    expect(result.current!.montoDevuelto).toBe(tx.total)
    expect(result.current!.comisionDevuelta).toBe(tx.comision)
    expect(result.current!.impuestoDevuelto).toBe(tx.impuesto)
  })

  it('generates reverso ID with TX prefix', () => {
    const { result } = renderHook(() => useReversalCalc(tx, '', false))
    expect(result.current!.idReverso).toContain('REV-TX001')
  })

  it('calculates proportional amounts for partial reversal', () => {
    // 75.00 is 50% of 150.00
    const { result } = renderHook(() => useReversalCalc(tx, '75.00', true))
    expect(result.current).not.toBeNull()
    expect(result.current!.montoDevuelto).toBe('75')
    expect(result.current!.comisionDevuelta).toBe('1.88') // 3.75 * 0.5 = 1.875 → 1.88
    expect(result.current!.impuestoDevuelto).toBe('11.53') // 23.06 * 0.5 = 11.53
  })

  it('returns null for null transaction', () => {
    const { result } = renderHook(() => useReversalCalc(null, '', false))
    expect(result.current).toBeNull()
  })

  it('returns null for empty monto in partial', () => {
    const { result } = renderHook(() => useReversalCalc(tx, '', true))
    expect(result.current).toBeNull()
  })

  it('returns null for zero monto in partial', () => {
    const { result } = renderHook(() => useReversalCalc(tx, '0', true))
    expect(result.current).toBeNull()
  })

  it('generates timestamp', () => {
    const { result } = renderHook(() => useReversalCalc(tx, '', false))
    expect(result.current!.timestamp).toBeTruthy()
    expect(new Date(result.current!.timestamp).toISOString()).toBe(result.current!.timestamp)
  })

  it('uses same idTransaccionOriginal', () => {
    const { result } = renderHook(() => useReversalCalc(tx, '', false))
    expect(result.current!.idTransaccionOriginal).toBe(tx.id)
  })
})
