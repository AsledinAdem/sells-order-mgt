# Order Desk

A calm, modern sales-order dashboard for small businesses. Order Desk keeps every sale — from phone, Instagram, WhatsApp, Telegram, or anywhere else — in one place, from the moment it arrives until it is delivered.

Built with **Next.js 16**, **TypeScript**, **Tailwind CSS v4**, **Lucide** icons, **Auth.js**, **Drizzle ORM**, **Neon PostgreSQL**, and **pnpm**.

## What's included

- **Dashboard header** with company name, signed-in user, live date/time, and an Add order button.
- **Summary cards** for total orders, pending orders, and delivered orders.
- **Sales orders table** with order ID, date, customer name/email/phone, quantity, unit price, total price, colour-coded status, and View / Edit / Delete actions.
- **Newest orders first**, fixed-height table that fits the screen, and pagination for overflow.
- **Search and status filters** (All, Pending, Preparing, Delivered) with live result counts.
- **Add / Edit order modals** with validated customer details, country code + phone, product picker, quantity (default 1), auto-filled price, adjustable price on edit, and calculated total.
- **Product catalog modal** opened from the header, with live stock counts, an Add product form, single-product deletion, and a bulk **Delete out of stock** action. Out-of-stock products stay visible in the catalog but are hidden from the new-order product picker; existing orders keep their original product name and price.
- **Stock is derived from orders.** Product starting stock lives in the catalog, and the available quantity is the starting stock minus the quantities of all current orders. Creating, editing, or deleting an order updates availability automatically, and the quantity field is capped at what is actually available.
- **Stock checks happen in the database.** Order creation and edits run in a transaction with the product row locked, so two simultaneous checkouts cannot oversell the same stock.
- **View order modal** with full customer and order details plus a status timeline.
- **Delete confirmation modal** that shows the selected order details before removal.
- **Workspace settings** (company name, display name, currency, time zone) saved per user in PostgreSQL, with a blocking first-run setup step.
- **Real email/password authentication** with hashed passwords, plus persisted Google / Microsoft / Apple OAuth accounts when credentials are configured.
- **Password reset** with single-use, expiring tokens. Links are printed to the server console in development; set `RESEND_API_KEY` and `EMAIL_FROM` to send them with Resend.
- **Per-user data isolation.** Orders, products, and settings are scoped to the signed-in user's workspace.
- **Responsive layout** for desktop, tablet, and mobile, with a subtle warm ivory / charcoal / amber theme.

## Getting started

### 1. Install dependencies

```bash
pnpm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env.local`, then set:

```bash
AUTH_SECRET=your-generated-secret
AUTH_TRUST_HOST=true

# Pooled Neon URL — used by the app at runtime
DATABASE_URL=postgresql://user:password@host-pooler.region.aws.neon.tech/neondb?sslmode=require

# Direct/unpooled Neon URL — used by migrations and seeding
DATABASE_URL_UNPOOLED=postgresql://user:password@host.region.aws.neon.tech/neondb?sslmode=require
```

Generate an auth secret with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

### 3. Create and seed the database

```bash
pnpm db:generate   # generate SQL from src/db/schema
pnpm db:migrate    # apply pending migrations to Neon
pnpm db:seed       # demo user, workspace, 8 products, 24 orders
```

The seed is idempotent. It creates the demo account with a real bcrypt hash, so you can sign in immediately. Order numbers start at `ORD-1065` for new orders after the seeded `ORD-1041`–`ORD-1064` history.

The demo account can be customised with `DEMO_EMAIL`, `DEMO_PASSWORD`, and `DEMO_NAME`. Defaults:

```text
Email:    demo@orderdesk.app
Password: demo1234
Name:     Ava Thompson
```

### 4. Run the development server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

### 5. Production build

```bash
pnpm typecheck
pnpm build
pnpm start
```

## Database

The schema lives in `src/db/schema` and is generated into versioned SQL migrations in `drizzle/`. The application uses Drizzle with the Neon serverless driver over a pooled connection.

| Table | Purpose |
| --- | --- |
| `users` | Email/password and OAuth users. Emails are unique case-insensitively. |
| `accounts` | Persisted OAuth identities, unique per provider account. |
| `sessions` | Database session table from the ER design. Auth.js uses JWT sessions because the credentials provider requires them. |
| `verification_tokens` | Single-use password-reset tokens (hashed, one hour). |
| `workspace_settings` | Company name, display name, currency, and time zone per user. |
| `products` | Catalog with starting stock and price per user. |
| `orders` | Orders with immutable product name/price snapshots, `SET NULL` product references, and concurrency-safe `ORD-####` numbers from `order_number_seq`. |

Deleting a product keeps order history intact: `orders.product_id` becomes `NULL` while the original name and unit price remain in the snapshot columns.

Common commands:

| Command | Description |
| --- | --- |
| `pnpm db:generate` | Generate a migration from schema changes |
| `pnpm db:migrate` | Apply pending migrations |
| `pnpm db:seed` | Seed the demo workspace (idempotent) |
| `pnpm db:studio` | Open Drizzle Studio |

## Authentication

- Credentials sign-in checks `users.password_hash` with bcrypt.
- New accounts are created in `users` and signed in immediately.
- OAuth users and their `accounts` rows persist in PostgreSQL.
- Password-reset links are stored in `verification_tokens`, expire after one hour, and are deleted after use.
- Without `RESEND_API_KEY` and `EMAIL_FROM`, reset links are logged to the server console in development. Production should configure email delivery.

## OAuth providers

The Google, Microsoft, and Apple buttons are always visible. Each provider becomes active as soon as its credentials exist in `.env.local`; until then, clicking it shows a toast naming the environment variables to add. Auth.js uses the provider's official flow, and first-time OAuth users are provisioned automatically.

### Google

1. Create an OAuth client at <https://console.cloud.google.com/apis/credentials>.
2. Add the authorised redirect URI:
   `http://localhost:3000/api/auth/callback/google`
3. Set:

```bash
AUTH_GOOGLE_ID=
AUTH_GOOGLE_SECRET=
```

### Microsoft Entra ID

1. Register an app at <https://entra.microsoft.com>.
2. Add the redirect URI:
   `http://localhost:3000/api/auth/callback/microsoft-entra-id`
3. Set:

```bash
AUTH_MICROSOFT_ENTRA_ID_ID=
AUTH_MICROSOFT_ENTRA_ID_SECRET=
AUTH_MICROSOFT_ENTRA_ID_ISSUER=https://login.microsoftonline.com/common/v2.0
```

### Apple

1. Create a Services ID at <https://developer.apple.com/account/resources/identifiers>.
2. Add the redirect URI:
   `http://localhost:3000/api/auth/callback/apple`
3. Set:

```bash
AUTH_APPLE_ID=
AUTH_APPLE_SECRET=
```

For production, replace `http://localhost:3000` with your deployed URL in both the provider console and environment configuration.

## Scripts

| Command           | Description                            |
| ----------------- | -------------------------------------- |
| `pnpm dev`        | Start the development server           |
| `pnpm typecheck`  | Run TypeScript without emitting files  |
| `pnpm build`      | Create a production build              |
| `pnpm start`      | Serve the production build             |
| `pnpm db:generate`| Generate Drizzle migrations            |
| `pnpm db:migrate` | Apply migrations to Neon               |
| `pnpm db:seed`    | Seed the demo workspace                |
| `pnpm db:studio`  | Open Drizzle Studio                    |

## Project structure

```text
docs/                  Interactive Neon PostgreSQL ER diagram (self-contained HTML)
drizzle/               Generated SQL migrations
src/
  app/                 App Router pages, layout, global theme, auth route
    login/             Centered authentication screen
    reset-password/    Password-reset form
    dashboard/         Server-guarded dashboard page and data loading
  components/
    auth/              Sign-in, sign-up, forgot/reset password, provider buttons
    dashboard/         Header, summary cards, toolbar, table, pagination
    orders/            Add/edit, view, delete modals
    products/          Product catalog, add-product, delete-product modals
    settings/          Workspace setup and settings modal
    ui/                Buttons, inputs, selects, modal, toaster, logo
  db/
    schema/            Drizzle table definitions
    actions/           Authenticated Server Actions for orders, products, settings, auth
    queries.ts         Server-side dashboard queries
    seed.ts            Idempotent demo seed
    seed-data.ts       Fixed UUIDs, products, and order history for the demo
  lib/                 Types, formatting, countries, validation, stock helpers
  providers/           Server-seeded React providers calling Server Actions
  auth.ts              Auth.js configuration (credentials + conditional OAuth + Drizzle adapter)
```

## Notes

- **Statuses are managed manually** (Pending → Preparing → Delivered); there is no online delivery tracking.
- **Product names, prices, and starting stock are fixed after creation.** Products can be added or deleted, but there is no edit/restock form yet. Availability is always recalculated from orders.
- **Auth.js uses JWT sessions.** The ER diagram's `sessions` table exists for database sessions, but the credentials provider requires JWT sessions in Auth.js v5.
- The dashboard is protected server-side with `auth()`; there is no middleware. Routes redirect unauthenticated visitors to `/login`, and `/` redirects to `/dashboard`.
