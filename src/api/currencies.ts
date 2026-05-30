import { apiRequest } from './client'
import type { Currency } from '@/types'

export async function getCurrencies(): Promise<Currency[]> {
  return apiRequest<Currency[]>('/currencies')
}
