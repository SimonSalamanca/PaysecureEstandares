import { apiRequest } from './client'

interface ReversalResponse {
  idReverso: string
  idTransaccionOriginal: string
  montoDevuelto: string
  comisionDevuelta: string
  impuestoDevuelto: string
  timestamp: string
}

export async function createReversal(
  transactionId: string,
  isPartial: boolean,
  montoADevolver?: string,
): Promise<ReversalResponse> {
  return apiRequest<ReversalResponse>('/reversals', {
    method: 'POST',
    body: JSON.stringify({ transactionId, isPartial, montoADevolver }),
  })
}
