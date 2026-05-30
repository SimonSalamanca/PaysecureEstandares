# PaySecure

Plataforma de pagos digitales seguros.

## Stack

- **Frontend**: React 18, TypeScript, Vite 6, Tailwind CSS, Zustand, Radix UI, react-router-dom, decimal.js, Zod
- **Backend**: Fastify 5, TypeScript, Drizzle ORM, PostgreSQL, JWT (fastify-jwt), bcrypt, Zod

## Requisitos

- Node.js 20+
- PostgreSQL 16+
- npm

## Setup

### 1. Clonar e instalar dependencias

```bash
# Frontend
cd paysecure
npm install

# Backend
cd paysecure-api
npm install
```

### 2. Configurar variables de entorno

```bash
# Backend — copiar y editar
cp paysecure-api/.env.example paysecure-api/.env
# Editar DATABASE_URL con tu contraseña de PostgreSQL
# Editar JWT_SECRET con un string aleatorio seguro

# Frontend (opcional — el default apunta a localhost:3001)
cp .env.example .env
```

### 3. Crear base de datos

```bash
createdb paysecure
```

### 4. Aplicar esquema y seed

```bash
cd paysecure-api
npx drizzle-kit push
npm run db:seed
```

### 5. Iniciar desarrollo

```bash
# Terminal 1 — Backend (puerto 3001)
cd paysecure-api
npm run dev

# Terminal 2 — Frontend (puerto 5173)
cd paysecure
npm run dev
```

## Tests

```bash
# Frontend (57 tests)
npm test

# Backend (16 tests)
cd paysecure-api && npm test
```

## Scripts disponibles

### Frontend (`paysecure/`)

| Comando | Descripción |
|---------|-------------|
| `npm run dev` | Servidor de desarrollo (Vite) |
| `npm run build` | Compilar TypeScript + build Vite |
| `npm test` | Correr tests (Vitest) |
| `npm run lint` | ESLint |
| `npm run preview` | Preview de build de producción |

### Backend (`paysecure-api/`)

| Comando | Descripción |
|---------|-------------|
| `npm run dev` | Servidor de desarrollo (tsx watch) |
| `npm run build` | Compilar TypeScript |
| `npm start` | Iniciar servidor compilado |
| `npm test` | Correr tests (Vitest) |
| `npm run db:push` | Sincronizar esquema Drizzle con DB |
| `npm run db:seed` | Insertar datos iniciales |
| `npm run db:generate` | Generar migración Drizzle |
| `npm run db:migrate` | Aplicar migraciones |

## Roles de usuario

| Rol | Descripción |
|-----|-------------|
| `admin` | Acceso a gestión de tarifas, usuarios, reversos |
| `user` | Usuario estándar con roles Turista/Anfitrion/NegocioLocal |

## Tipos de transacción

| Tipo | Descripción |
|------|-------------|
| `Pago` | Pago entre usuarios |
| `Transferencia` | Transferencia de fondos |
| `Recarga` | Recarga de saldo |

## Divisas soportadas

| Código | Moneda | Decimales |
|--------|--------|-----------|
| USD | Dólar estadounidense | 2 |
| COP | Peso colombiano | 0 |
| EUR | Euro | 2 |
| MXN | Peso mexicano | 2 |

## API endpoints

### Públicos
- `GET /api/health` — Health check

### Autenticación
- `POST /api/auth/register` — Registro (rol user)
- `POST /api/auth/login` — Login (devuelve JWT)

### Protegidos (requieren JWT)
- `GET /api/commissions` — Listar tarifas
- `POST /api/transactions` — Crear transacción
- `GET /api/transactions/my` — Mis transacciones
- `GET /api/transactions/:id` — Detalle de transacción
- `POST /api/exchange/convert` — Convertir divisas
- `POST /api/reversals` — Solicitar reverso
- `GET /api/currencies` — Listar monedas

### Admin (requieren rol admin)
- `GET /api/admin/users` — Listar usuarios
- `DELETE /api/admin/users/:id` — Eliminar usuario
- `GET /api/admin/reversals` — Listar reversos
- `GET /api/admin/transactions` — Listar transacciones
- `PUT /api/admin/commissions/:id` — Actualizar tasa de comisión
- `PUT /api/admin/currencies/:code` — Actualizar tasa de moneda
