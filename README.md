# OANRO web

OANRO is a Bangladesh-based brand. This repository is its website, [oanro.com](https://oanro.com), in
English and Bangla (`/bn`).

- **Store:** winter clothing, caps and tech items with collections, product pages, a bag, checkout
  (bKash, Nagad or cash on delivery), order tracking, wishlist and customer accounts.
- **Studio:** web, app and business-software services, case studies, enquiries, and a client
  Workspace for projects, approvals, files and invoices.
- **Admin:** orders and payments, catalog, content, customers, staff roles, reports, activity log
  and the JUNO shopping assistant.

## Stack

Next.js 16 (App Router) · React 19 · TypeScript · PostgreSQL with Drizzle ORM and SQL migrations ·
Better Auth (email and password, optional Google, two-step codes) · Tailwind CSS 4 with hand-written
CSS · three.js for the 3D studies · Node test runner with PGlite · hosted on Vercel.

How the parts fit together: **[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)**.

## Get started

Requires Node.js 20.9 or later and a PostgreSQL database you can safely write to.

```bash
npm ci
cp .env.example .env.local   # fill in values; never commit this file
npm run db:migrate           # apply drizzle/*.sql to DATABASE_URL
npm run dev
```

Point `DATABASE_URL` at a local or development database, never production. Sign-in needs
`OANRO_AUTH_ENABLED=true`, `BETTER_AUTH_URL`, `BETTER_AUTH_SECRET`, `SMTP_URL` and `AUTH_EMAIL_FROM`.
Every other variable in [`.env.example`](.env.example) is optional. `META_CAPI_TOKEN` and
`OANRO_FILE_STORAGE` are also read by the code but are not listed there yet.

To make a verified account the single Owner (once per database):

```bash
npm run owner:bootstrap -- VERIFIED_USER_ID "reason"
```

## Everyday commands

```bash
npm run typecheck      # TypeScript
npx eslint src         # lint
npm test               # tests on an in-memory database
npm run format:check   # Prettier
npm run db:generate    # new migration after editing src/lib/db/schema.ts
```

Production builds from `main`. Daily jobs are listed in `vercel.json` and need `CRON_SECRET`.
The assistant's setup and controls are in [docs/assistant-setup.md](docs/assistant-setup.md).
`AGENTS.md` holds instructions for coding agents.
