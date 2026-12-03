# BME Supabase → Neon migration

This branch introduces a Vercel API backend and a PostgreSQL schema for Neon. The browser no longer needs a Supabase SDK or service key.

## Before cutover
1. Create a Neon project on its free plan and copy its pooled connection string.
2. Run `database/schema.sql` in the Neon SQL Editor.
3. Provision the first admin from a trusted terminal:
   `DATABASE_URL=... ADMIN_EMAIL=... ADMIN_PASSWORD=... node scripts/create-admin.mjs`
   Use a unique password of at least 12 characters. Never put it in Vite variables.
4. Add these Vercel environment variables for Production and Preview:
   - `DATABASE_URL` — Neon pooled connection string
   - `SESSION_SECRET` — random secret of at least 32 characters
   - `GEMINI_API_KEY` — optional; flyer text generation
   - `HUGGINGFACE_API_KEY` — optional; flyer image generation
   - `ALLOW_STAFF_SIGNUP` — leave unset/false unless controlled staff signup is intentionally enabled
5. Deploy the migration branch as a Preview deployment and test login, CRUD, receipts, finance and both flyer actions before switching production.

## Data migration
Export the existing Supabase tables (`properties`, `customer_requests`, `receipts`, and `profiles`) while the old project is still accessible. Import the business tables into Neon after creating the schema. Do not cancel/delete the old project until row counts and receipt totals have been reconciled. This repository does not have access to the old Supabase database or its backups, so the export/import must be performed by an account with project access.

## Security
- Session tokens are signed server-side and stored in HttpOnly cookies.
- Database credentials, password hashes and AI provider keys stay server-side.
- All data endpoints require an authenticated session and accept only allow-listed tables/columns.
- Staff signup is disabled unless explicitly enabled.
- Use HTTPS in Vercel production. Rotate the Supabase key if it was ever exposed outside this public client configuration.

## Current scope
The backend supports the current properties, customer request, receipt and finance table shapes plus Gemini/Hugging Face proxy endpoints. This is an infrastructure migration branch, not a production cutover: verify the UI integration and migrate existing records before deploying it to the live domain.
