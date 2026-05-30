import type { FastifyInstance } from 'fastify'
import { exchangeSchema } from '@/validators/exchange.schema'
import { calculateExchange } from '@/services/calc.service'

export async function exchangeRoutes(fastify: FastifyInstance) {
  fastify.addHook('onRequest', fastify.authenticate)

  fastify.post('/api/exchange/convert', async (request, reply) => {
    const parsed = exchangeSchema.parse(request.body)
    try {
      return await calculateExchange(parsed.monto, parsed.fromCurrency, parsed.toCurrency)
    } catch (err: any) {
      reply.status(400).send({ error: err.message })
    }
  })
}
