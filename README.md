# PennyCore

A personal budget & expenses tracking REST API — users record income and
expenses by category, set monthly budgets per category, and get spending
reports, trends, and CSV exports.

Built as a production-minded backend: modular architecture, hardened
authentication with rotating refresh tokens, strict input validation, and
structured logging.

> **Status:** work in progress. The core modules (auth, users, categories,
> transactions, budgets, reports) are implemented; Docker packaging, broader
> test coverage, and full OpenAPI documentation are in progress.

## Features

- **Authentication** — Argon2 password hashing, short-lived JWT access
  tokens (15 min), and opaque refresh tokens stored hashed in the database,
  delivered in an `httpOnly` cookie, rotated on every use, with
  reuse detection that revokes all sessions if a stolen token is replayed.
- **Categories** — per-user income/expense categories with colors and
  soft deletion.
- **Transactions** — full CRUD with filtering (type, category, date range),
  sorting, and pagination. Money is stored as `Decimal(12, 2)`, never float.
- **Budgets** — a monthly limit per expense category, with live progress
  (spent, remaining, percent used, over-budget flag).
- **Reports** — monthly summary (income, expense, balance), spending by
  category with percentages, multi-month trends, and CSV export.
- **Hardening** — Helmet headers, CORS, response compression, global and
  auth-specific rate limiting, request IDs, structured logs (pino),
  fail-fast environment validation, and graceful shutdown.

## Tech Stack

| Layer      | Choice                                            |
| ---------- | ------------------------------------------------- |
| Runtime    | Node.js 22 (ESM)                                  |
| Framework  | Express 5                                         |
| Database   | PostgreSQL 16                                     |
| ORM        | Prisma 7 (migrations included)                    |
| Validation | Zod                                               |
| Auth       | Argon2 + JWT + rotating refresh tokens            |
| Logging    | pino / pino-http                                  |
| Docs       | OpenAPI 3 + Swagger UI (non-production)           |
| Tests      | Vitest + Supertest                                |
| Tooling    | pnpm, ESLint, Prettier, Docker Compose (database) |

## Architecture

Each feature is a self-contained module with the same layered structure —
HTTP concerns never leak into business logic, and only repositories talk to
the database:

```
src/
├── app.js                  # Express app: middleware pipeline
├── server.js               # HTTP server + graceful shutdown
├── routes.js               # Mounts all modules under /api/v1
├── config/
│   ├── env.js              # Zod-validated environment (fail-fast)
│   ├── db.js               # Prisma client
│   └── logger.js           # pino logger
├── middlewares/
│   ├── authenticate.js     # JWT access-token verification
│   ├── authorized.js       # Role-based authorization
│   ├── validate.js         # Zod request validation
│   └── errorHandler.js     # Central error → JSON envelope mapping
├── modules/
│   ├── auth/               # register, login, refresh, logout
│   ├── users/              # profile (GET/PATCH /me)
│   ├── categories/         # CRUD
│   ├── transactions/       # CRUD + filtering/pagination
│   ├── budgets/            # monthly limits + progress
│   └── reports/            # summary, by-category, trends, CSV export
│       └── <module>.routes.js      # route definitions
│       └── <module>.controller.js  # HTTP in/out
│       └── <module>.service.js     # business rules
│       └── <module>.repository.js  # Prisma queries
│       └── <module>.schema.js      # Zod schemas
├── utils/                  # ApiError, asyncHandler, response envelope, dates
└── docs/openapi.yaml       # OpenAPI specification
```

Ownership is enforced in every query (`userId` is part of each `where`
clause), so one user can never read or modify another user's data.

## Getting Started

### Prerequisites

- Node.js ≥ 22
- pnpm
- Docker (for the PostgreSQL database) — or any PostgreSQL 16 instance

### Setup

```bash
git clone https://github.com/Assem-Elmasri/PennyCore.git
cd PennyCore

pnpm install

cp .env.example .env
# edit .env: set DATABASE_URL and strong JWT secrets

docker compose up -d        # starts PostgreSQL on :5432
pnpm db:generate            # generate the Prisma client
pnpm db:migrate             # apply migrations

pnpm dev                    # API on http://localhost:3000
```

Interactive API docs (Swagger UI) are served at
`http://localhost:3000/docs` outside production.

### Environment variables

| Variable            | Description                      | Default      |
| ------------------- | -------------------------------- | ------------ |
| `NODE_ENV`          | `dev`, `test`, or `prod`         | `dev`        |
| `PORT`              | HTTP port                        | `3000`       |
| `DATABASE_URL`      | PostgreSQL connection string     | — (required) |
| `JWT_ACCESS_SECRET` | Secret for signing access tokens | — (required) |
| `ACCESS_TTL`        | Access-token lifetime            | `15m`        |
| `REFRESH_TTL_DAYS`  | Refresh-token lifetime in days   | `7`          |
| `CORS_ORIGIN`       | Allowed CORS origin              | `*`          |

## API Overview

Base URL: `/api/v1`. All responses use a uniform envelope:

```jsonc
// success
{ "success": true, "data": { /* ... */ }, "meta": { /* pagination, when relevant */ } }

// error
{
  "success": false,
  "error": { "code": "VALIDATION_ERROR", "message": "...", "details": [] },
  "requestId": "..."
}
```

### Authentication flow

1. `POST /auth/register` or `POST /auth/login` returns a short-lived
   **access token** in the body and sets a **refresh token** as an
   `httpOnly` cookie scoped to `/api/v1/auth`.
2. Send the access token as `Authorization: Bearer <token>` on every
   protected request.
3. When it expires, call `POST /auth/refresh` (cookie is sent automatically)
   to get a new access token. The refresh token is **rotated** on every use;
   replaying an already-rotated token revokes all of the user's sessions.
4. `POST /auth/logout` revokes the refresh token and clears the cookie.

### Endpoints

| Method   | Path                   | Auth   | Description                            |
| -------- | ---------------------- | ------ | -------------------------------------- |
| `GET`    | `/health`              | —      | Service health and uptime              |
| `POST`   | `/auth/register`       | —      | Create account, returns tokens         |
| `POST`   | `/auth/login`          | —      | Log in, returns tokens                 |
| `POST`   | `/auth/refresh`        | Cookie | Rotate refresh token, new access token |
| `POST`   | `/auth/logout`         | Cookie | Revoke refresh token                   |
| `GET`    | `/users/me`            | Yes    | Current user profile                   |
| `PATCH`  | `/users/me`            | Yes    | Update profile                         |
| `GET`    | `/categories`          | Yes    | List categories                        |
| `POST`   | `/categories`          | Yes    | Create category                        |
| `PATCH`  | `/categories/:id`      | Yes    | Update category                        |
| `DELETE` | `/categories/:id`      | Yes    | Soft-delete category                   |
| `GET`    | `/transactions`        | Yes    | List (filter, sort, paginate)          |
| `POST`   | `/transactions`        | Yes    | Create transaction                     |
| `GET`    | `/transactions/:id`    | Yes    | Get one transaction                    |
| `PATCH`  | `/transactions/:id`    | Yes    | Update transaction                     |
| `DELETE` | `/transactions/:id`    | Yes    | Soft-delete transaction                |
| `GET`    | `/budgets`             | Yes    | Budgets with current-month progress    |
| `POST`   | `/budgets`             | Yes    | Create budget for a category           |
| `PATCH`  | `/budgets/:id`         | Yes    | Update budget                          |
| `DELETE` | `/budgets/:id`         | Yes    | Soft-delete budget                     |
| `GET`    | `/reports/summary`     | Yes    | Monthly income / expense / balance     |
| `GET`    | `/reports/by-category` | Yes    | Monthly spending per category          |
| `GET`    | `/reports/trends`      | Yes    | Income/expense trend over N months     |
| `GET`    | `/reports/export`      | Yes    | Export transactions as CSV             |

### Example

```bash
# Register (saves the refresh cookie to cookies.txt)
curl -i -c cookies.txt -X POST http://localhost:3000/api/v1/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"email":"me@example.com","name":"Assem","password":"supersecret1"}'

# Create a category, then a transaction (use the returned accessToken)
curl -X POST http://localhost:3000/api/v1/categories \
  -H 'Authorization: Bearer <accessToken>' \
  -H 'Content-Type: application/json' \
  -d '{"name":"Food","type":"EXPENSE","color":"#f59e0b"}'

curl -X POST http://localhost:3000/api/v1/transactions \
  -H 'Authorization: Bearer <accessToken>' \
  -H 'Content-Type: application/json' \
  -d '{"type":"EXPENSE","amount":12.50,"categoryId":"<id>","date":"2026-12-01","note":"Lunch"}'

# Monthly summary
curl 'http://localhost:3000/api/v1/reports/summary?month=2026-12' \
  -H 'Authorization: Bearer <accessToken>'
```

## Scripts

| Command            | Description                        |
| ------------------ | ---------------------------------- |
| `pnpm dev`         | Start with auto-reload (tsx watch) |
| `pnpm start`       | Start the server                   |
| `pnpm test`        | Run the test suite (Vitest)        |
| `pnpm lint`        | Lint with ESLint                   |
| `pnpm db:generate` | Generate the Prisma client         |
| `pnpm db:migrate`  | Create/apply a migration (dev)     |
| `pnpm db:deploy`   | Apply migrations (production)      |
| `pnpm db:studio`   | Open Prisma Studio                 |

## Testing

Integration tests (Vitest + Supertest) exercise the real HTTP layer against
a running database:

```bash
docker compose up -d
pnpm db:migrate
pnpm test
```

## Roadmap

- [ ] Dockerfile for the API service (Compose currently runs only the database)
- [ ] Expand test coverage (auth rotation/reuse, budgets progress, ownership)
- [ ] Complete OpenAPI coverage for all endpoints
- [ ] Recurring transactions
- [ ] Frontend client

## License

ISC
