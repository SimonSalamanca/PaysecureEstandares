import { pgTable, varchar, numeric, boolean, timestamp, integer, uniqueIndex } from 'drizzle-orm/pg-core'

export const transactions = pgTable('transactions', {
  id: varchar('id', { length: 50 }).primaryKey(),
  type: varchar('type', { length: 20 }).notNull(),
  userRole: varchar('user_role', { length: 20 }).notNull(),
  status: varchar('status', { length: 20 }).notNull().default('exitoso'),
  montoBase: varchar('monto_base', { length: 20 }).notNull(),
  comision: varchar('comision', { length: 20 }).notNull(),
  impuesto: varchar('impuesto', { length: 20 }).notNull(),
  total: varchar('total', { length: 20 }).notNull(),
  currency: varchar('currency', { length: 3 }).notNull().default('USD'),
  reversalEligible: boolean('reversal_eligible').notNull().default(true),
  userId: varchar('user_id', { length: 20 }),
  createdAt: timestamp('created_at').notNull().defaultNow(),
})

export const commissions = pgTable('commissions', {
  id: varchar('id', { length: 10 }).primaryKey(),
  transactionType: varchar('transaction_type', { length: 20 }).notNull(),
  userRole: varchar('user_role', { length: 20 }).notNull(),
  rate: varchar('rate', { length: 10 }).notNull(),
  validFrom: varchar('valid_from', { length: 10 }).notNull(),
}, (table) => ({
  typeRoleUnique: uniqueIndex('commissions_type_role_idx').on(table.transactionType, table.userRole),
}))

export const currencies = pgTable('currencies', {
  code: varchar('code', { length: 3 }).primaryKey(),
  name: varchar('name', { length: 50 }).notNull(),
  symbol: varchar('symbol', { length: 5 }).notNull(),
  decimals: integer('decimals').notNull(),
  rateToBase: varchar('rate_to_base', { length: 20 }).notNull(),
})

export const reversals = pgTable('reversals', {
  id: varchar('id', { length: 50 }).primaryKey(),
  transactionId: varchar('transaction_id', { length: 50 }).notNull().references(() => transactions.id),
  montoDevuelto: varchar('monto_devuelto', { length: 20 }).notNull(),
  comisionDevuelta: varchar('comision_devuelta', { length: 20 }).notNull(),
  impuestoDevuelto: varchar('impuesto_devuelto', { length: 20 }).notNull(),
  status: varchar('status', { length: 20 }).notNull().default('processing'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
})

export const users = pgTable('users', {
  id: varchar('id', { length: 20 }).primaryKey(),
  email: varchar('email', { length: 100 }).notNull().unique(),
  passwordHash: varchar('password_hash', { length: 200 }).notNull(),
  role: varchar('role', { length: 20 }).notNull().default('user'),
  userRole: varchar('user_role', { length: 20 }).notNull().default('Turista'),
  preferredCurrency: varchar('preferred_currency', { length: 3 }).notNull().default('USD'),
})
