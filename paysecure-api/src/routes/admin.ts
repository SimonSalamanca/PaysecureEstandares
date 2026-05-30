import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify'
import { z } from 'zod'
import { getDb } from '@/db'
import { users, reversals, transactions, commissions, currencies } from '@/db/schema'
import { eq } from 'drizzle-orm'

export async function requireAdmin(request: FastifyRequest, reply: FastifyReply) {
  const payload = request.user as { role?: string } | null
  if (!payload || payload.role !== 'admin') {
    reply.status(403).send({ error: 'Acceso denegado. Se requiere rol admin.' })
    return
  }
}

export async function adminRoutes(fastify: FastifyInstance) {
  fastify.addHook('onRequest', fastify.authenticate)
  fastify.addHook('onRequest', requireAdmin)

  // GET /api/admin/users — listar todos los usuarios
  fastify.get('/api/admin/users', async () => {
    const db = getDb()
    return db.select({ id: users.id, email: users.email, role: users.role }).from(users)
  })

  // GET /api/admin/reversals — listar todos los reversos
  fastify.get('/api/admin/reversals', async () => {
    const db = getDb()
    return db.select().from(reversals).orderBy(reversals.createdAt)
  })

  // GET /api/admin/transactions — listar todas las transacciones
  fastify.get('/api/admin/transactions', async () => {
    const db = getDb()
    return db.select().from(transactions).orderBy(transactions.createdAt)
  })

  // DELETE /api/admin/users/:id — eliminar usuario
  fastify.delete('/api/admin/users/:id', async (request, reply) => {
    const { id } = request.params as { id: string }
    const db = getDb()
    const [user] = await db.select().from(users).where(eq(users.id, id)).limit(1)
    if (!user) {
      reply.status(404).send({ error: 'Usuario no encontrado' })
      return
    }
    await db.delete(users).where(eq(users.id, id))
    return { message: 'Usuario eliminado' }
  })

  // PUT /api/admin/commissions/:id — actualizar tasa de comisión
  const updateCommissionSchema = z.object({
    rate: z.string().regex(/^\d+(\.\d+)?$/, 'Tasa inválida'),
  })

  fastify.put('/api/admin/commissions/:id', async (request, reply) => {
    const { id } = request.params as { id: string }
    const { rate } = updateCommissionSchema.parse(request.body)
    const db = getDb()

    const [existing] = await db.select().from(commissions).where(eq(commissions.id, id)).limit(1)
    if (!existing) {
      reply.status(404).send({ error: 'Comisión no encontrada' })
      return
    }

    await db.update(commissions).set({ rate }).where(eq(commissions.id, id))
    return { message: 'Comisión actualizada', id, rate }
  })

  // PUT /api/admin/currencies/:code — actualizar tasa de moneda
  const updateCurrencySchema = z.object({
    rateToBase: z.string().regex(/^\d+(\.\d+)?$/, 'Tasa inválida'),
  })

  fastify.put('/api/admin/currencies/:code', async (request, reply) => {
    const { code } = request.params as { code: string }
    const { rateToBase } = updateCurrencySchema.parse(request.body)
    const db = getDb()

    const [existing] = await db.select().from(currencies).where(eq(currencies.code, code)).limit(1)
    if (!existing) {
      reply.status(404).send({ error: 'Moneda no encontrada' })
      return
    }

    await db.update(currencies).set({ rateToBase }).where(eq(currencies.code, code))
    return { message: 'Tasa actualizada', code, rateToBase }
  })
}