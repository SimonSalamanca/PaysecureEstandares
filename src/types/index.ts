export interface Commission {
  id: string
  transactionType: TransactionType
  userRole: UserRole
  rate: string
  validFrom: string
}

export interface Currency {
  code: string
  name: string
  symbol: string
  decimals: number
  rateToBase: string
}

export interface Transaction {
  id: string
  status: TransactionStatus
  type: TransactionType
  userRole: UserRole
  montoBase: string
  comision: string
  impuesto: string
  total: string
  currency: string
  createdAt: string
  reversalEligible: boolean
}

export type TransactionType = 'Pago' | 'Transferencia' | 'Recarga'

export type UserRole = 'Turista' | 'Anfitrion' | 'NegocioLocal'

export type TransactionStatus = 'exitoso' | 'fallido' | 'pendiente' | 'procesando' | 'revertido'

export type ReversalStatus = 'idle' | 'processing' | 'completed' | 'rejected'

export interface CalcResult {
  id: string
  montoBase: string
  comision: string
  impuesto: string
  total: string
  tasaComision: string
  tasaImpuesto: string
}

export interface ReversalResult {
  idReverso: string
  idTransaccionOriginal: string
  montoDevuelto: string
  comisionDevuelta: string
  impuestoDevuelto: string
  timestamp: string
}
