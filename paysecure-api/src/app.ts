import Fastify, { type FastifyRequest, type FastifyReply } from 'fastify'

declare module 'fastify' {
  interface FastifyInstance {
    authenticate: (request: FastifyRequest, reply: FastifyReply) => Promise<void>
  }
}
import cors from '@fastify/cors'
import jwt from '@fastify/jwt'
import rateLimit from '@fastify/rate-limit'
import { setupErrorHandler } from '@/plugins/error-handler'
import { transactionRoutes } from '@/routes/transactions'
import { commissionRoutes } from '@/routes/commissions'
import { currencyRoutes } from '@/routes/currencies'
import { exchangeRoutes } from '@/routes/exchange'
import { reversalRoutes } from '@/routes/reversals'
import { adminRoutes } from '@/routes/admin'
import { authRoutes } from '@/routes/auth'

export async function buildApp() {
  const fastify = Fastify({
    logger: {
      transport: {
        target: 'pino-pretty',
        options: { colorize: true },
      },
    },
  })

  const allowedOrigins = process.env.CORS_ORIGINS
    ? process.env.CORS_ORIGINS.split(',').map((s) => s.trim())
    : ['http://localhost:5173', 'http://localhost:4173']

  await fastify.register(cors, {
    origin: allowedOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  })

  await fastify.register(jwt, {
    secret: process.env.JWT_SECRET ?? (() => { throw new Error('JWT_SECRET environment variable is required') })(),
  })

  await fastify.register(rateLimit, {
    max: 100,
    timeWindow: '1 minute',
  })

  fastify.decorate('authenticate', async function (request: FastifyRequest, reply: FastifyReply) {
    try {
      await request.jwtVerify()
    } catch {
      reply.status(401).send({ error: 'No autorizado' })
    }
  })

  setupErrorHandler(fastify)

  await fastify.register(authRoutes)
  await fastify.register(transactionRoutes)
  await fastify.register(commissionRoutes)
  await fastify.register(currencyRoutes)
  await fastify.register(exchangeRoutes)
  await fastify.register(reversalRoutes)
  await fastify.register(adminRoutes)

  fastify.get('/api/health', async () => ({ status: 'ok', timestamp: new Date().toISOString() }))

  return fastify
}
