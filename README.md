# AI Agentathon Frontend

The React, TypeScript, and Vite application is in [`frontend/`](./frontend/).

## Run locally

Requires Node.js 20.19+ and npm.

```powershell
cd frontend
npm ci
Copy-Item .env.example .env
npm run dev
```

Set the `VITE_API_URL` and Supabase values in `frontend/.env` to connect to the API and Supabase project. The backend is maintained separately.

## Build

```powershell
cd frontend
npm run build
```
