import { create } from 'zustand'
import type { CalcResult, Commission, Currency, ReversalStatus, ReversalResult, TransactionStatus, Transaction } from '@/types'
import { createTransaction, getMyTransactions } from '@/api/transactions'
import { getCommissions } from '@/api/commissions'
import { getCurrencies } from '@/api/currencies'
import { createReversal } from '@/api/reversals'
import { ApiError } from '@/api/client'

interface TransactionState {
  // Data from API
  commissions: Commission[]
  currencies: Currency[]
  myTransactions: Transaction[]
  lastTransaction: CalcResult | null
  lastTransactionId: string | null
  lastTransactionServerTotal: string | null
  revertedTransactions: Record<string, TransactionStatus>
  reversalStatus: ReversalStatus
  reversalResult: ReversalResult | null
  currentCurrency: string
  convertedAmount: string | null
  calcError: string | null
  loading: boolean

  // Actions
  fetchCommissions: () => Promise<void>
  fetchCurrencies: () => Promise<void>
  fetchMyTransactions: () => Promise<void>
  confirmTransaction: (montoBase: string, type: any, role: any, frontendTotal: string, currency?: string) => Promise<boolean>
  submitReversal: (transactionId: string, isPartial: boolean, montoADevolver?: string) => Promise<void>
  setReversalStatus: (status: ReversalStatus) => void
  setConvertedAmount: (amount: string, currency: string) => void
  setCalcError: (error: string | null) => void
  reset: () => void
}

export const useTransactionStore = create<TransactionState>()((set, get) => ({
  commissions: [],
  currencies: [],
  myTransactions: [],
  lastTransaction: null,
  lastTransactionId: null,
  lastTransactionServerTotal: null,
  revertedTransactions: {},
  reversalStatus: 'idle',
  reversalResult: null,
  currentCurrency: 'USD',
  convertedAmount: null,
  calcError: null,
  loading: false,

  fetchCommissions: async () => {
    try {
      const data = await getCommissions()
      set({ commissions: data })
    } catch {
      // fallback: keep existing
    }
  },

  fetchCurrencies: async () => {
    try {
      const data = await getCurrencies()
      set({ currencies: data })
    } catch {
      // fallback
    }
  },

  fetchMyTransactions: async () => {
    try {
      const data = await getMyTransactions()
      set({ myTransactions: data })
    } catch {
      // fallback
    }
  },

  confirmTransaction: async (montoBase, type, role, frontendTotal, currency) => {
    set({ loading: true, calcError: null })
    try {
      const res = await createTransaction(montoBase, type, role, frontendTotal, currency)
      set({
        lastTransaction: {
          id: res.id,
          montoBase: res.montoBase,
          comision: res.comision,
          impuesto: res.impuesto,
          total: res.total,
          tasaComision: res.tasaComision,
          tasaImpuesto: res.tasaImpuesto,
        },
        lastTransactionId: res.id,
        lastTransactionServerTotal: res.total,
        loading: false,
      })
      return true
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        set({
          calcError: `El cálculo no coincide. Valor correcto del servidor: ${err.body?.serverTotal ?? '?'} USD`,
          lastTransactionServerTotal: err.body?.serverTotal ?? null,
          loading: false,
        })
        return false
      }
      set({
        calcError: err instanceof Error ? err.message : 'Error al confirmar transacción',
        loading: false,
      })
      return false
    }
  },

  submitReversal: async (transactionId, isPartial, montoADevolver) => {
    set({ loading: true, reversalStatus: 'processing', calcError: null })
    try {
      const res = await createReversal(transactionId, isPartial, montoADevolver)
      set({
        reversalResult: res,
        reversalStatus: 'completed',
        revertedTransactions: {
          ...get().revertedTransactions,
          [transactionId]: 'revertido',
        },
        loading: false,
      })
    } catch (err) {
      set({
        reversalStatus: 'rejected',
        calcError: err instanceof Error ? err.message : 'Error en reverso',
        loading: false,
      })
    }
  },

  setReversalStatus: (status) => set({ reversalStatus: status }),
  setConvertedAmount: (amount, currency) => set({ convertedAmount: amount, currentCurrency: currency }),
  setCalcError: (error) => set({ calcError: error }),
  reset: () => set({
    lastTransaction: null, lastTransactionId: null, lastTransactionServerTotal: null,
    convertedAmount: null, currentCurrency: 'USD', calcError: null, reversalResult: null,
  }),
}))
