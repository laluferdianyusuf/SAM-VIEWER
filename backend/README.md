# SAM Amman Backend

TypeScript REST API for the SAM Amman platform.

## Stack

- **Runtime:** Node.js 20 + TypeScript
- **Framework:** Express 5
- **ORM:** Prisma + PostgreSQL
- **Validation:** Zod
- **Logging:** Pino
- **API Docs:** Swagger UI (OpenAPI 3.0)

## Project structure

```
backend/
├── prisma/
│   ├── schema.prisma      # Database schema
│   ├── seed.ts            # Admin user seed
│   └── migrations/        # Versioned SQL migrations
├── src/
│   ├── app.ts             # Express app factory
│   ├── index.ts           # Server bootstrap
│   ├── lib/prisma.ts      # Prisma client singleton
│   ├── routes/            # Route definitions
│   ├── controllers/       # HTTP handlers
│   ├── services/          # Business logic
│   ├── repositories/      # Database access (Prisma)
│   ├── middleware/        # Auth, validation, errors
│   ├── utils/             # Helpers
│   ├── swagger/           # OpenAPI specification
│   └── types/             # Shared TypeScript types
├── dist/                  # Compiled output (gitignored)
└── tests/                 # Node test runner + supertest
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Development with hot reload |
| `npm run build` | `prisma generate` + compile TypeScript |
| `npm start` | Run production build |
| `npm test` | Run all tests |
| `npm run migrate` | Apply migrations (`prisma migrate deploy`) |
| `npm run migrate:dev` | Create/apply migrations in development |
| `npm run seed` | Seed initial admin user |
| `npm run db:studio` | Open Prisma Studio GUI |

## Database setup

### New project

```bash
cp .env.example .env
# Set DATABASE_URL or DB_* variables

npm install
npm run migrate:dev   # creates DB schema
npm run seed          # creates admin user
```

### Existing PostgreSQL (from Sequelize)

If you already have data from the old Sequelize migrations, baseline Prisma:

```bash
# 1. Set DATABASE_URL in .env
# 2. Mark initial migration as applied without running SQL:
npx prisma migrate resolve --applied 20250627000000_init
```

Or on a **fresh** database, run:

```bash
npm run migrate
npm run seed
```

## Environment

```env
# Recommended
DATABASE_URL=postgresql://USER:PASS@HOST:5432/DB_NAME

# Or legacy (auto-composed if DATABASE_URL unset)
DB_USER=
DB_PASS=
DB_NAME=
DB_HOST=localhost
DB_PORT=5432
```

## API documentation (Swagger)

| URL | Description |
|-----|-------------|
| http://localhost:2090/api-docs | Interactive Swagger UI |
| http://localhost:2090/api-docs.json | OpenAPI 3.0 JSON spec |

## Health checks

| Endpoint | Purpose |
|----------|---------|
| `GET /health` | Liveness |
| `GET /health/ready` | Readiness (PostgreSQL via Prisma) |

## Prisma models

| Model | Table | Description |
|-------|-------|-------------|
| `User` | `users` | Auth users |
| `Device` | `devices` | SAM devices |
| `DataRecord` | `data` | Speed/video records |
| `Schedule` | `schedules` | Cron schedules |
| `Email` | `emails` | Report recipients |
| `Log` | `logs` | Activity logs |
| `Location` | `locations` | Location names |
| `UserDevice` | `user_devices` | User-device assignments |

## Testing

```bash
npm test
```

Requires `JWT_SECRET` in environment (tests use a default if unset).
