import type { FastifyInstance, FastifyError } from 'fastify'
import { CalcMismatchError } from '@/services/calc.service'

export function setupErrorHandler(fastify: FastifyInstance) {
  fastify.setErrorHandler((error: FastifyError | CalcMismatchError | Error, _request, reply) => {
    if (error instanceof CalcMismatchError) {
      return reply.status(409).send({
        error: 'CALC_MISMATCH',
        message: error.message,
        serverTotal: error.serverTotal,
      })
    }

    const validation = (error as FastifyError).validation
    if (validation) {
      return reply.status(400).send({
        error: 'VALIDATION_ERROR',
        message: 'Datos inválidos',
        details: validation.map((v: any) => v.message),
      })
    }

    const statusCode = (error as any).statusCode ?? 500
    reply.status(statusCode).send({
      error: error.name ?? 'INTERNAL_ERROR',
      message: error.message ?? 'Error interno del servidor',
    })
  })
}
