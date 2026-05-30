import { z } from 'zod'

export const montoBaseSchema = z.string()
  .refine((val) => {
    if (!val) return false
    try {
      const num = Number(val)
      return !isNaN(num) && num > 0
    } catch {
      return false
    }
  }, 'El monto debe ser un número positivo')
  .refine((val) => {
    const parts = val.split('.')
    if (parts.length > 2) return false
    if (parts.length === 2 && parts[1].length > 2) return false
    return true
  }, 'Máximo 2 decimales')

export const calculateTransactionSchema = z.object({
  montoBase: montoBaseSchema,
  transactionType: z.enum(['Pago', 'Transferencia', 'Recarga']),
  userRole: z.enum(['Turista', 'Anfitrion', 'NegocioLocal']),
  frontendTotal: z.string().optional(),
})

export const createTransactionSchema = z.object({
  montoBase: montoBaseSchema,
  transactionType: z.enum(['Pago', 'Transferencia', 'Recarga']),
  userRole: z.enum(['Turista', 'Anfitrion', 'NegocioLocal']),
  currency: z.string().length(3).default('USD'),
  frontendTotal: z.string().optional(),
})

export type CalculateTransactionInput = z.infer<typeof calculateTransactionSchema>
export type CreateTransactionInput = z.infer<typeof createTransactionSchema>
