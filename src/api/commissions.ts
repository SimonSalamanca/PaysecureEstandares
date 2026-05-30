import { apiRequest } from './client'
import type { Commission } from '@/types'

export async function getCommissions(): Promise<Commission[]> {
  return apiRequest<Commission[]>('/commissions')
}
