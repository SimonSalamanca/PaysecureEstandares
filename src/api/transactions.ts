import { apiRequest } from './client'
import type { CalcResult, TransactionType, UserRole } from '@/types'

interface CreateTransactionResponse extends CalcResult {
  id: string
}

export async function createTransaction(
  montoBase: string,
  transactionType: TransactionType,
  userRole: UserRole,
  frontendTotal?: string,
  currency?: string,
): Promise<CreateTransactionResponse> {
  return apiRequest<CreateTransactionResponse>('/transactions', {
    method: 'POST',
    body: JSON.stringify({ montoBase, transactionType, userRole, frontendTotal, currency }),
  })
}

export async function getMyTransactions() {
  return apiRequest<any[]>('/transactions/my')
}

export async function getTransactionById(id: string) {
  return apiRequest<any>(`/transactions/${id}`)
}
