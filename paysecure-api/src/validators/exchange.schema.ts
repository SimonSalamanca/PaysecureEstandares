import { z } from 'zod'
import { montoBaseSchema } from './transaction.schema'

export const exchangeSchema = z.object({
  monto: montoBaseSchema,
  fromCurrency: z.string().length(3, 'Código ISO inválido'),
  toCurrency: z.string().length(3, 'Código ISO inválido'),
})

export type ExchangeInput = z.infer<typeof exchangeSchema>
