import type { FastifyInstance } from 'fastify'
import { getDb } from '@/db'
import { commissions } from '@/db/schema'
import { and, eq } from 'drizzle-orm'

export async function commissionRoutes(fastify: FastifyInstance) {
  fastify.addHook('onRequest', fastify.authenticate)

  // GET /api/commissions
  fastify.get('/api/commissions', async () => {
    const db = getDb()
    return db.select().from(commissions)
  })

  // GET /api/commissions/:type/:role
  fastify.get('/api/commissions/:type/:role', async (request, reply) => {
    const { type, role } = request.params as { type: string; role: string }
    const db = getDb()
    const [result] = await db
      .select()
      .from(commissions)
      .where(and(
        eq(commissions.transactionType, type as any),
        eq(commissions.userRole, role as any),
      ))
      .limit(1)

    if (!result) {
      reply.status(404).send({ error: 'Comisión no encontrada' })
      return
    }
    return result
  })
}
