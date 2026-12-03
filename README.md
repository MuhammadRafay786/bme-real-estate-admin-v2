# Bismillah BME — Real Estate & Marketing Admin

BME's React + Vite admin dashboard. The backend is a Vercel serverless API connected to Neon PostgreSQL; Supabase is not required.

## Features
- Admin/staff authentication with HttpOnly sessions
- Property inventory and availability
- Customer requests and follow-ups
- Receipt creation and PDF output
- Income, expense and finance records
- Property flyer generation (optional Gemini text and Hugging Face image providers)

## Setup
See [NEON_MIGRATION.md](./NEON_MIGRATION.md) for database setup, Vercel environment variables, admin provisioning and the safe Supabase data export/import process.

Run locally with `npm install` and `npm run dev`. The API routes require the same environment variables as the Vercel deployment and a Neon database initialized with `database/schema.sql`.
