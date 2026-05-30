import { z } from 'zod'

export const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'Contraseña debe tener al menos 6 caracteres'),
})

const userRoleEnum = z.enum(['Turista', 'Anfitrion', 'NegocioLocal'])
const currencyEnum = z.enum(['USD', 'COP', 'EUR', 'MXN'])

export const registerSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'Contraseña debe tener al menos 6 caracteres'),
  userRole: userRoleEnum.default('Turista'),
  preferredCurrency: currencyEnum.default('USD'),
})

export type LoginInput = z.infer<typeof loginSchema>
export type RegisterInput = z.infer<typeof registerSchema>
