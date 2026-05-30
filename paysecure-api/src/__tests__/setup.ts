import { beforeAll, afterAll } from 'vitest'

// Set test environment
process.env.JWT_SECRET = 'test-secret'
process.env.DATABASE_URL = 'postgres://postgres:postgres@localhost:5432/paysecure_test'
