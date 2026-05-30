import { apiRequest } from './client'

interface ExchangeResponse {
  resultado: string
  tasa: string
  timestamp: string
}

export async function convertCurrency(
  monto: string,
  fromCurrency: string,
  toCurrency: string,
): Promise<ExchangeResponse> {
  return apiRequest<ExchangeResponse>('/exchange/convert', {
    method: 'POST',
    body: JSON.stringify({ monto, fromCurrency, toCurrency }),
  })
}
