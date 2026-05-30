import { z } from 'zod'
import { montoBaseSchema } from './transaction.schema'

export const reversalRequestSchema = z.object({
  transactionId: z.string().min(1, 'ID de transacción requerido'),
  montoADevolver: z.string().optional(),
  isPartial: z.boolean().default(false),
})

export type ReversalRequestInput = z.infer<typeof reversalRequestSchema>
