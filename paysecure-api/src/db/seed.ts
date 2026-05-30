import { getDb } from './index'
import { commissions, currencies, transactions, users } from './schema'
import bcrypt from 'bcrypt'

const COMMISSIONS_DATA = [
  { id: 'C01', transactionType: 'Pago', userRole: 'Turista', rate: '2.50', validFrom: '2026-01-01' },
  { id: 'C02', transactionType: 'Pago', userRole: 'Anfitrion', rate: '1.80', validFrom: '2026-01-01' },
  { id: 'C03', transactionType: 'Pago', userRole: 'NegocioLocal', rate: '1.20', validFrom: '2026-01-01' },
  { id: 'C04', transactionType: 'Transferencia', userRole: 'Turista', rate: '3.00', validFrom: '2026-01-01' },
  { id: 'C05', transactionType: 'Transferencia', userRole: 'Anfitrion', rate: '2.20', validFrom: '2026-01-01' },
  { id: 'C06', transactionType: 'Transferencia', userRole: 'NegocioLocal', rate: '1.50', validFrom: '2026-01-01' },
  { id: 'C07', transactionType: 'Recarga', userRole: 'Turista', rate: '1.00', validFrom: '2026-01-01' },
  { id: 'C08', transactionType: 'Recarga', userRole: 'Anfitrion', rate: '0.80', validFrom: '2026-01-01' },
  { id: 'C09', transactionType: 'Recarga', userRole: 'NegocioLocal', rate: '0.50', validFrom: '2026-01-01' },
]

const CURRENCIES_DATA = [
  { code: 'USD', name: 'Dólar estadounidense', symbol: '$', decimals: 2, rateToBase: '1.000000' },
  { code: 'COP', name: 'Peso colombiano', symbol: '$', decimals: 0, rateToBase: '0.000241' },
  { code: 'EUR', name: 'Euro', symbol: '€', decimals: 2, rateToBase: '1.083200' },
  { code: 'MXN', name: 'Peso mexicano', symbol: '$', decimals: 2, rateToBase: '0.052100' },
]

const TRANSACTIONS_DATA = [
  {
    id: 'TX001', type: 'Pago', userRole: 'Turista', status: 'exitoso',
    montoBase: '150.00', comision: '3.75', impuesto: '23.06', total: '176.81',
    currency: 'USD', reversalEligible: true,
    createdAt: new Date('2026-05-01T10:30:00Z'),
  },
  {
    id: 'TX002', type: 'Transferencia', userRole: 'Anfitrion', status: 'exitoso',
    montoBase: '500.00', comision: '11.00', impuesto: '76.65', total: '587.65',
    currency: 'USD', reversalEligible: false,
    createdAt: new Date('2026-04-28T08:15:00Z'),
  },
]

async function seed() {
  const db = getDb()

  console.log('Seeding commissions...')
  for (const c of COMMISSIONS_DATA) {
    await db.insert(commissions).values(c).onConflictDoNothing({ target: commissions.id })
  }

  console.log('Seeding currencies...')
  for (const c of CURRENCIES_DATA) {
    await db.insert(currencies).values(c).onConflictDoNothing({ target: currencies.code })
  }

  console.log('Seeding transactions...')
  for (const t of TRANSACTIONS_DATA) {
    await db.insert(transactions).values(t).onConflictDoNothing({ target: transactions.id })
  }

  console.log('Seeding users...')
  const hash = await bcrypt.hash('admin123', 10)
  await db.insert(users).values({
    id: 'U001',
    email: 'admin@paysecure.com',
    passwordHash: hash,
    role: 'admin',
    userRole: 'Anfitrion',
    preferredCurrency: 'USD',
  }).onConflictDoNothing({ target: users.id })

  const hash2 = await bcrypt.hash('user123', 10)
  await db.insert(users).values({
    id: 'U002',
    email: 'user@paysecure.com',
    passwordHash: hash2,
    role: 'user',
    userRole: 'Turista',
    preferredCurrency: 'COP',
  }).onConflictDoNothing({ target: users.id })

  console.log('Seed completed!')
}

seed().catch(console.error)
