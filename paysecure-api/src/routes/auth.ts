import type { FastifyInstance } from 'fastify'
import { loginSchema, registerSchema } from '@/validators/auth.schema'
import { getDb } from '@/db'
import { users } from '@/db/schema'
import bcrypt from 'bcrypt'
import { eq } from 'drizzle-orm'

const MAX_AUTH_REQUESTS = 10
const AUTH_TIME_WINDOW = '1 minute'

export async function authRoutes(fastify: FastifyInstance) {
  fastify.post('/api/auth/login', {
    config: { rateLimit: { max: MAX_AUTH_REQUESTS, timeWindow: AUTH_TIME_WINDOW } },
  }, async (request, reply) => {
    const parsed = loginSchema.parse(request.body)

    const db = getDb()
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, parsed.email))
      .limit(1)

    if (!user) {
      reply.status(401).send({ error: 'Credenciales inválidas' })
      return
    }

    const valid = await bcrypt.compare(parsed.password, user.passwordHash)
    if (!valid) {
      reply.status(401).send({ error: 'Credenciales inválidas' })
      return
    }

    const token = fastify.jwt.sign({
      id: user.id, email: user.email, role: user.role,
      userRole: user.userRole, preferredCurrency: user.preferredCurrency,
    })
    return {
      token,
      user: {
        id: user.id, email: user.email, role: user.role,
        userRole: user.userRole, preferredCurrency: user.preferredCurrency,
      },
    }
  })

  fastify.post('/api/auth/register', {
    config: { rateLimit: { max: MAX_AUTH_REQUESTS, timeWindow: AUTH_TIME_WINDOW } },
  }, async (request, reply) => {
    const parsed = registerSchema.parse(request.body)

    const db = getDb()
    const [existing] = await db
      .select()
      .from(users)
      .where(eq(users.email, parsed.email))
      .limit(1)

    if (existing) {
      reply.status(409).send({ error: 'El email ya está registrado' })
      return
    }

    const hash = await bcrypt.hash(parsed.password, 10)
    const id = `U${Date.now().toString(36).toUpperCase()}`

    await db.insert(users).values({
      id,
      email: parsed.email,
      passwordHash: hash,
      role: 'user',
      userRole: parsed.userRole,
      preferredCurrency: parsed.preferredCurrency,
    })

    const token = fastify.jwt.sign({
      id, email: parsed.email, role: 'user',
      userRole: parsed.userRole, preferredCurrency: parsed.preferredCurrency,
    })
    return {
      token,
      user: {
        id, email: parsed.email, role: 'user',
        userRole: parsed.userRole, preferredCurrency: parsed.preferredCurrency,
      },
    }
  })
}