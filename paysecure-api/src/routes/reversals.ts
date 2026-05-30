import type { FastifyInstance } from 'fastify'
import { reversalRequestSchema } from '@/validators/reversal.schema'
import { calculateReversal } from '@/services/calc.service'
import { getDb } from '@/db'
import { reversals, transactions } from '@/db/schema'
import { eq } from 'drizzle-orm'

export async function reversalRoutes(fastify: FastifyInstance) {
  fastify.addHook('onRequest', fastify.authenticate)

  // POST /api/reversals — solicitar reverso
  fastify.post('/api/reversals', async (request, reply) => {
    const parsed = reversalRequestSchema.parse(request.body)

    let reversalResult: any
    try {
      reversalResult = await calculateReversal(
        parsed.transactionId, parsed.isPartial, parsed.montoADevolver,
      )
    } catch (err: any) {
      reply.status(400).send({ error: err.message })
      return
    }

    const db = getDb()
    await db.insert(reversals).values({
      id: reversalResult.idReverso,
      transactionId: parsed.transactionId,
      montoDevuelto: reversalResult.montoDevuelto,
      comisionDevuelta: reversalResult.comisionDevuelta,
      impuestoDevuelto: reversalResult.impuestoDevuelto,
      status: 'processing',
      createdAt: new Date(),
    })

    await db.update(transactions)
      .set({ status: 'revertido' })
      .where(eq(transactions.id, parsed.transactionId))

    await db.update(reversals)
      .set({ status: 'completed' })
      .where(eq(reversals.id, reversalResult.idReverso))

    return reversalResult
  })

  // GET /api/reversals/:id
  fastify.get('/api/reversals/:id', async (request, reply) => {
    const { id } = request.params as { id: string }
    const db = getDb()
    const [rev] = await db.select().from(reversals).where(eq(reversals.id, id)).limit(1)
    if (!rev) {
      reply.status(404).send({ error: 'Reverso no encontrado' })
      return
    }
    return rev
  })
}
