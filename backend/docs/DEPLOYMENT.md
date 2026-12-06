# Agentathon Setup & Deployment Guide

## 1. Supabase Setup (Database & Private Storage)

1. Create a Supabase project and note `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY`.
2. Run the SQL migrations in order in the Supabase SQL Editor (or via Supabase CLI):
   - `backend/supabase/migrations/001_initial_schema.sql`
   - `backend/supabase/migrations/002_rls_policies.sql`
   - `backend/supabase/migrations/003_functions_and_transactions.sql`
   - `backend/supabase/migrations/004_storage_buckets.sql`
   - `backend/supabase/migrations/005_grants.sql`
3. Seed initial event configuration and problem statements:
   - `backend/supabase/seed.sql`
4. Verify in Supabase Storage that `payment-screenshots` and `project-presentations` exist and both are marked **Private** (`public = false`).

## 2. Creating Admin Accounts

Public admin sign-up is disabled. Provision admins via the backend script:

```bash
cd backend
node scripts/createAdmin.js --email=admin@sece.ac.in --password="StrongAdminPassword123!" --name="Event Admin" --role=SUPER_ADMIN
```

## 3. SMTP Configuration

Configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM_NAME`, and `SMTP_FROM_EMAIL` in `backend/.env`.
For Gmail SMTP, use an App Password with `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=587`, `SMTP_SECURE=false`.
Note: Under transient network failures after `DATA` transmission, SMTP retries may rarely deliver a duplicate email if the remote server accepted the message before disconnecting.

## 4. Payment Gateway Configuration

Update `payment_gateway_url`, `registration_fee`, `currency`, `min_team_size`, `max_team_size`, and `registration_deadline` directly in the `events` table (seeded initially from `seed.sql`). The frontend loads these live from `GET /api/agentathon/config`.

## 5. Local Development

```bash
# Terminal 1 — Backend (http://localhost:5000)
cd backend
cp .env.example .env
# Fill SUPABASE_* and SMTP_* values in .env
npm install
npm run dev

# Terminal 2 — Frontend (http://localhost:3000)
cd frontend
cp .env.example .env
npm install
npm run dev
```

Vite proxies `/api` requests to `http://localhost:5000` automatically during local development.

## 6. Production Deployment

- **Backend (Render / Railway)**:
  - Root directory: `backend`
  - Build command: `npm install`
  - Start command: `npm start`
  - Set `NODE_ENV=production`, `FRONTEND_URL=https://your-frontend.vercel.app`, `BACKEND_URL=https://your-backend.onrender.com`, `ALLOWED_ORIGINS=https://your-frontend.vercel.app`, plus Supabase and SMTP env vars.
- **Frontend (Vercel)**:
  - Retain `frontend/vercel.json`.
  - Set `VITE_AGENTATHON_API_URL=https://your-backend.onrender.com/api/agentathon`.
- **Orphaned Storage Cleanup (Cron)**:
  - Run `npm run cleanup-orphans -- --dry-run` to preview or `npm run cleanup-orphans` to remove orphaned files older than 24h.
