# Vested Capital Investments

AI-powered investment platform built with Next.js + PostgreSQL.

## Quick Start

```bash
npm install
npm run build
npm start
```

## Environment Variables

Set these in Render dashboard:

- `DATABASE_URL` - PostgreSQL connection string (Neon)
- `JWT_SECRET` - Session secret key
- `NEXT_PUBLIC_APP_URL` - Your live domain
- `CRON_SECRET` - Daily earnings cron secret
- `NODE_ENV` - Set to `production`

## After Deploying

Visit `/api/admin/seed` once to load all investment plans.

## Admin Login

- Super Admin: `vested_admin` / `VestedCapital2026!`
- Second Admin: `vested_second` / `VestedSecond2026!`
