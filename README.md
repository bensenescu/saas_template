# Every App

## Development

### Prerequisites

- [Docker](https://docs.docker.com/get-docker/) (for local Postgres)
- [pnpm](https://pnpm.io/installation)

### 1. Start local Postgres

```sh
docker compose up -d
```

### 2. Environment

```sh
cp .env.local.example .env.local
```

Generate a `BETTER_AUTH_SECRET` and paste it into `.env.local`:

```sh
openssl rand -base64 32
```

The `.env.local` file contains:

- `DATABASE_URL` — used by drizzle-kit for migrations (direct TCP to Postgres)
- `CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE` — used by wrangler
  to provide the `HYPERDRIVE` binding during local dev
  ([docs](https://developers.cloudflare.com/hyperdrive/configuration/local-development/))
- `APP_URL` / `BETTER_AUTH_SECRET` — used by the app at runtime

### 3. Install + migrate + run

```sh
pnpm install

# Generate and run migrations
pnpm run db:generate
pnpm run db:migrate

# Start the app
pnpm dev
```

Then open:

- http://localhost:3001/sign-up (first user becomes `owner`)
- http://localhost:3001/sign-in
- http://localhost:3001/forgot-password

### How the database connection works

| Context                          | Driver                                   | Connection                                                                                                                                            |
| -------------------------------- | ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Local dev** (`pnpm dev`)       | `postgres` via `drizzle-orm/postgres-js` | Wrangler reads `CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE` and provides it as `env.HYPERDRIVE.connectionString`                        |
| **Production** (deployed Worker) | `postgres` via `drizzle-orm/postgres-js` | [Cloudflare Hyperdrive](https://developers.cloudflare.com/hyperdrive/) provides `env.HYPERDRIVE.connectionString` with connection pooling and caching |
| **Migrations** (drizzle-kit)     | `drizzle-kit` built-in                   | Uses `DATABASE_URL` from `.env.local` (or CI env) — direct TCP to Postgres                                                                            |

## Deploy

### 1. Create a Hyperdrive configuration

```sh
npx wrangler hyperdrive create my-app-db \
  --connection-string="postgres://user:password@your-neon-host:5432/dbname"
```

Copy the `id` from the output and replace `"placeholder"` in `wrangler.jsonc`.

### 2. Set secrets

```sh
npx wrangler secret put BETTER_AUTH_SECRET
npx wrangler secret put APP_URL
```

### 3. Run migrations against production

```sh
pnpm run db:migrate:prod
```

Ensure `.env.production` includes `DATABASE_URL` pointing at your production Postgres.

Environment files used by migrations:

- Default (`pnpm run db:migrate`): loads `.env` then `.env.local` (override)
- Local (`pnpm run db:migrate:local`): loads `.env.local`
- Production (`pnpm run db:migrate:prod`): loads `.env.production`

You can also pick any env file explicitly:

```sh
DOTENV_CONFIG_PATH=.env.staging pnpm run db:migrate
```

### 4. Deploy

```sh
pnpm run deploy
```
