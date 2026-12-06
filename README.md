# AMIGO

AMIGO is a child-centered platform foundation for everyday independence, confidence, and choice. It is not a medical or diagnostic product.

## Requirements

- Node.js 20.9 or newer
- pnpm 9 or newer (or npm)
- PostgreSQL 15 or newer

## Run locally

1. Install dependencies: `pnpm install` (or `npm install`).
2. Copy `.env.example` to `.env` and set `DATABASE_URL` and a random `AUTH_SECRET` of at least 32 characters.
3. Create the local PostgreSQL database, then run `pnpm db:generate` and `pnpm db:migrate`.
4. Start with `pnpm dev` and open http://localhost:3000.

Other checks: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`. Prisma Studio: `pnpm db:studio`.

## Environment

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string used by Prisma. |
| `AUTH_SECRET` | Secret reserved for signed authentication sessions; use a unique random value. |
| `AUTH_URL` | Canonical app URL used by the future authentication provider. |

Do not commit `.env` or real child information. The app validates required server environment variables at startup when the env module is imported.

## Structure

```text
src/
  app/                  App Router pages and route layouts
    kids/                Child experience
    parent/              Parent experience
    specialist/          Permission-gated specialist placeholder
  components/            Reusable UI, brand, and navigation components
  lib/
    auth/                Session adapter and server authorization checks
    coins/               Auditable wallet transaction boundary
    db/                  Prisma client
    ai/                  Server-side future AI provider contract
    validation/          Zod input and environment schemas
prisma/schema.prisma     Normalized PostgreSQL model
docs/                    Privacy, architecture, and integration notes
```

## Product state

Landing, parent dashboard sections, child home/goals/achievements, and specialist placeholder are frontend demos with sample content. They do not require a database. No real accounts, profile creation, reward actions, or AI interactions are active. Protected data access helpers fail closed, but the session adapter intentionally returns no user until a real authentication provider is configured.

## Architecture and security decisions

- Adult `User` records are distinct from `ChildProfile` records. Parent-child relationships are explicit and revocable.
- Specialist access has an explicit status, progress scope, and optional expiration. Server checks enforce active grants.
- Achievement shares refer to one achievement and one recipient. They do not authorize history access.
- Wallet balance is derived from transactions. There is no mutable balance column. The award service checks approved completion ownership and creates a unique-linked transaction inside a database transaction.
- Child conversations have no schema model and are not included in parent or specialist views.
- External input is validated with Zod at domain boundaries; authorization belongs in server services, not client UI.
- Sample content is clearly marked as demo data and must not be confused with persisted information.

## Database migrations

Edit `prisma/schema.prisma`, then run `pnpm db:migrate` locally to create and apply a migration. Deploy committed migrations with `pnpm db:deploy`. Run `pnpm db:generate` after schema changes. The first migration has not been generated in this starter.

## Next milestone

Add Auth.js with a tested account and session strategy, implement parent onboarding and relationship creation with consent records, then expose a small set of server actions guarded by authorization tests. Keep demo routes visibly separate from real child data until auth and privacy workflows are complete.
# amigo
