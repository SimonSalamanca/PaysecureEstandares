import type { FastifyInstance } from 'fastify'
import { calculateTransactionSchema, createTransactionSchema } from '@/validators/transaction.schema'
import { calculateTransaction } from '@/services/calc.service'
import { getDb } from '@/db'
import { transactions } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { requireAdmin } from '@/routes/admin'

let txCounter = 0
function generateTxId(): string {
  txCounter++
  const ts = Date.now().toString(36).toUpperCase()
  return `TX-${ts}-${String(txCounter).padStart(3, '0')}`
}

export async function transactionRoutes(fastify: FastifyInstance) {
  fastify.addHook('onRequest', fastify.authenticate)

  // POST /api/transactions/calculate — solo calcula, no persiste
  fastify.post('/api/transactions/calculate', async (request, reply) => {
    const parsed = calculateTransactionSchema.parse(request.body)
    const { result, verified } = await calculateTransaction(
      parsed.montoBase, parsed.transactionType, parsed.userRole, parsed.frontendTotal,
    )
    return { result, verified }
  })

  // POST /api/transactions — calcula + persiste + valida
  fastify.post('/api/transactions', async (request, reply) => {
    const parsed = createTransactionSchema.parse(request.body)
    const user = request.user as { id?: string } | null
    const { result } = await calculateTransaction(
      parsed.montoBase, parsed.transactionType, parsed.userRole, parsed.frontendTotal,
    )

    const id = generateTxId()
    const db = getDb()
    await db.insert(transactions).values({
      id,
      type: parsed.transactionType,
      userRole: parsed.userRole,
      status: 'exitoso',
      montoBase: result.montoBase,
      comision: result.comision,
      impuesto: result.impuesto,
      total: result.total,
      currency: parsed.currency ?? 'USD',
      reversalEligible: true,
      userId: user?.id ?? null,
      createdAt: new Date(),
    })

    return { id, ...result }
  })

  // GET /api/transactions — todas (solo admin)
  fastify.get('/api/transactions', { preHandler: [requireAdmin] }, async () => {
    const db = getDb()
    return db.select().from(transactions).orderBy(transactions.createdAt)
  })

  // GET /api/transactions/my — del usuario logueado
  fastify.get('/api/transactions/my', async (request) => {
    const user = request.user as { id?: string } | null
    if (!user?.id) return []
    const db = getDb()
    return db.select().from(transactions)
      .where(eq(transactions.userId, user.id))
      .orderBy(transactions.createdAt)
  })

  // GET /api/transactions/:id — solo propietario o admin
  fastify.get('/api/transactions/:id', async (request, reply) => {
    const { id } = request.params as { id: string }
    const user = request.user as { id?: string; role?: string } | null
    const db = getDb()
    const [tx] = await db.select().from(transactions).where(eq(transactions.id, id)).limit(1)
    if (!tx) {
      reply.status(404).send({ error: 'Transacción no encontrada' })
      return
    }
    if (user?.role !== 'admin' && tx.userId && tx.userId !== user?.id) {
      reply.status(403).send({ error: 'No autorizado para ver esta transacción' })
      return
    }
    return tx
  })
}
