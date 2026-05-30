import { z } from 'zod'

export const montoSchema = z.string()
  .refine((val) => {
    if (!val) return false
    const num = Number(val)
    return !isNaN(num) && num > 0
  }, { message: 'El monto debe ser un número positivo' })
  .refine((val) => {
    const parts = val.split('.')
    if (parts.length > 2) return false
    if (parts.length === 2 && parts[1].length > 2) return false
    return true
  }, { message: 'Máximo 2 decimales' })

export const transactionSchema = z.object({
  montoBase: montoSchema,
  transactionType: z.enum(['Pago', 'Transferencia', 'Recarga']),
  userRole: z.enum(['Turista', 'Anfitrion', 'NegocioLocal']),
})

export const exchangeSchema = z.object({
  monto: montoSchema,
  fromCurrency: z.string().length(3),
  toCurrency: z.string().length(3),
})

export const reversalSearchSchema = z.object({
  searchId: z.string().min(1, 'Ingresa un ID de transacción'),
})

export type TransactionFormData = z.infer<typeof transactionSchema>
export type ExchangeFormData = z.infer<typeof exchangeSchema>
