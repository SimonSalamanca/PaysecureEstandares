export type TransactionType = 'Pago' | 'Transferencia' | 'Recarga'
export type UserRole = 'Turista' | 'Anfitrion' | 'NegocioLocal'
export type TransactionStatus = 'exitoso' | 'fallido' | 'pendiente' | 'procesando' | 'revertido'
export type ReversalStatus = 'processing' | 'completed' | 'rejected'

export interface Transaction {
  id: string
  type: TransactionType
  userRole: UserRole
  status: TransactionStatus
  montoBase: string
  comision: string
  impuesto: string
  total: string
  currency: string
  reversalEligible: boolean
  createdAt: string
  userId?: string
}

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

export interface Reversal {
  id: string
  transactionId: string
  montoDevuelto: string
  comisionDevuelta: string
  impuestoDevuelto: string
  status: ReversalStatus
  createdAt: string
}

export interface User {
  id: string
  email: string
  passwordHash: string
  role: string
}

export interface CalcResult {
  montoBase: string
  comision: string
  impuesto: string
  total: string
  tasaComision: string
  tasaImpuesto: string
}
