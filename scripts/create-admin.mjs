import { neon } from "@neondatabase/serverless";
import bcrypt from "bcryptjs";
const { DATABASE_URL, ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME = "BME Administrator" } = process.env;
if (!DATABASE_URL || !ADMIN_EMAIL || !ADMIN_PASSWORD) throw new Error("Set DATABASE_URL, ADMIN_EMAIL and ADMIN_PASSWORD before running this script.");
if (ADMIN_PASSWORD.length < 12) throw new Error("ADMIN_PASSWORD must be at least 12 characters.");
const sql = neon(DATABASE_URL);
const hash = await bcrypt.hash(ADMIN_PASSWORD, 12);
await sql`INSERT INTO app_users(email,password_hash,full_name) VALUES(${ADMIN_EMAIL.toLowerCase()},${hash},${ADMIN_NAME}) ON CONFLICT(email) DO UPDATE SET password_hash=EXCLUDED.password_hash,full_name=EXCLUDED.full_name,is_active=true,updated_at=now()`;
console.log(`Admin account provisioned for ${ADMIN_EMAIL.toLowerCase()}.`);
