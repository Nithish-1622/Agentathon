# Agentathon Setup & Deployment Guide

## 1. Supabase Setup (Database & Private Storage)

1. Create a Supabase project and note `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY`.
2. Run the SQL migrations in order in the Supabase SQL Editor (or via Supabase CLI):
   - `backend/supabase/migrations/001_initial_schema.sql`
   - `backend/supabase/migrations/002_rls_policies.sql`
   - `backend/supabase/migrations/003_functions_and_transactions.sql`
   - `backend/supabase/migrations/004_storage_buckets.sql`
   - `backend/supabase/migrations/005_grants.sql`
   - `backend/supabase/migrations/006_add_team_head_department.sql`
   - `backend/supabase/migrations/007_member_payment_screenshots.sql`
   - `backend/supabase/migrations/008_evaluation_and_announcement_emails.sql`
   - `backend/supabase/migrations/009_update_team_size_3_to_5.sql`
   - `backend/supabase/migrations/010_unique_team_name.sql`
   - `backend/supabase/migrations/011_update_problem_statements.sql`
3. Seed initial event configuration and problem statements:
   - `backend/supabase/seed.sql`
4. Verify in Supabase Storage that `payment-screenshots` and `project-presentations` exist and both are marked **Private** (`public = false`).

## 2. Creating Admin Accounts

Public admin sign-up is disabled. Provision admins via the backend script:

```bash
cd backend
node scripts/createAdmin.js --email=admin@sece.ac.in --password="StrongAdminPassword123!" --name="Event Admin" --role=SUPER_ADMIN
```

## 3. Gmail API Configuration (HTTPS Port 443 — Works on Koyeb/Render Free Tiers)

Because free cloud hosts often block raw SMTP ports (`25`, `587`, `465`), Agentathon sends emails via the **Gmail REST API v1** over HTTPS (`443`) using OAuth2:

1. Open [Google Cloud Console](https://console.cloud.google.com/) → create/select a project → **APIs & Services → Library** → enable **Gmail API**.
2. Go to **APIs & Services → OAuth consent screen**:
   - Choose **External**, fill app name (`Agentathon`), add `ai.agentathon@gmail.com` under **Test users**, and publish or keep in Testing mode.
3. Go to **APIs & Services → Credentials → + Create Credentials → OAuth client ID**:
   - Application type: **Web application**.
   - Under **Authorized redirect URIs**, add: `https://developers.google.com/oauthplayground`.
   - Copy the **Client ID** and **Client Secret**.
4. Open [OAuth 2.0 Playground](https://developers.google.com/oauthplayground):
   - Click the gear icon (top right) → check **Use your own OAuth credentials** → paste your Client ID and Client Secret.
   - In Step 1, enter scope `https://www.googleapis.com/auth/gmail.send` → click **Authorize APIs** → sign in with `ai.agentathon@gmail.com` and allow.
   - In Step 2, click **Exchange authorization code for tokens** → copy the **Refresh token**.
5. Set `GMAIL_CLIENT_ID`, `GMAIL_CLIENT_SECRET`, `GMAIL_REFRESH_TOKEN`, `GMAIL_SENDER_NAME`, and `GMAIL_SENDER_EMAIL` in `backend/.env` (and in Koyeb/Render environment variables).

## 4. Payment Gateway Configuration

Update `payment_gateway_url`, `registration_fee`, `currency`, `min_team_size`, `max_team_size`, and `registration_deadline` directly in the `events` table (seeded initially from `seed.sql`). The frontend loads these live from `GET /api/agentathon/config`.

## 5. Local Development

```bash
# Terminal 1 — Backend (http://localhost:5000)
cd backend
cp .env.example .env
# Fill SUPABASE_* and GMAIL_* values in .env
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
  - Set `NODE_ENV=production`, `FRONTEND_URL=https://your-frontend.vercel.app`, `BACKEND_URL=https://your-backend.onrender.com`, `ALLOWED_ORIGINS=https://your-frontend.vercel.app`, plus Supabase and Gmail API (`GMAIL_*`) env vars.
- **Frontend (Vercel)**:
  - Retain `frontend/vercel.json`.
  - Set `VITE_AGENTATHON_API_URL=https://your-backend.onrender.com/api/agentathon`.
- **Orphaned Storage Cleanup (Cron)**:
  - Run `npm run cleanup-orphans -- --dry-run` to preview or `npm run cleanup-orphans` to remove orphaned files older than 24h.
