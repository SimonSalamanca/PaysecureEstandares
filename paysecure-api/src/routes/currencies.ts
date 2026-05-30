import type { FastifyInstance } from 'fastify'
import { getDb } from '@/db'
import { currencies } from '@/db/schema'

export async function currencyRoutes(fastify: FastifyInstance) {
  fastify.addHook('onRequest', fastify.authenticate)

  fastify.get('/api/currencies', async () => {
    const db = getDb()
    return db.select().from(currencies)
  })
}
