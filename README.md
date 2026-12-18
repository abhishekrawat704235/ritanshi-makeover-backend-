# Backend

Express + TypeScript API scaffold. `GET /api/health` is the starter endpoint. Add database-backed booking and admin endpoints when a persistence and authentication provider are selected; the frontend currently stores bookings in localStorage and is intentionally unchanged.

## Local development
1. Copy `.env.example` to `.env` and set values.
2. Run `npm install`.
3. Run `npm run dev`.

Vercel deployment: create a separate Vercel project with Root Directory set to `backend`. The `api/index.ts` entry exports the Express app as a serverless function. Set `FRONTEND_ORIGIN` in Vercel environment settings.
