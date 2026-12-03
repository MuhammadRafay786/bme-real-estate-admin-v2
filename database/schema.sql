-- BME Real Estate Admin: PostgreSQL schema for Neon.
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE TABLE IF NOT EXISTS app_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  full_name text,
  mobile text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS properties (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), title text NOT NULL,
  type text NOT NULL CHECK (type IN ('RENT','SALE','PURCHASE')),
  rooms integer NOT NULL DEFAULT 1, price numeric NOT NULL DEFAULT 0,
  location text, area text, details text,
  status text NOT NULL DEFAULT 'AVAILABLE' CHECK (status IN ('AVAILABLE','RENTED','SOLD')),
  is_available boolean NOT NULL DEFAULT true, owner_name text, owner_contact text,
  images text[] NOT NULL DEFAULT '{}', created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS customer_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL, mobile text NOT NULL,
  email text, type text NOT NULL CHECK (type IN ('RENT','PURCHASE','SALE')),
  bedrooms integer, rooms integer NOT NULL DEFAULT 1, budget numeric NOT NULL DEFAULT 0,
  location text, area text, details text, source text NOT NULL DEFAULT 'WALK_IN',
  status text NOT NULL DEFAULT 'ACTIVE', family_members integer DEFAULT 1,
  preferred_location text, purpose text, notes text, available_properties text[] NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS receipts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), receipt_number text NOT NULL UNIQUE,
  client_name text NOT NULL, client_contact text NOT NULL, father_name text, nic_number text,
  address text, area text, plot_no text, total_amount numeric NOT NULL DEFAULT 0,
  received_amount numeric NOT NULL DEFAULT 0, balance numeric NOT NULL DEFAULT 0,
  details text, is_rental boolean DEFAULT false, monthly_rent numeric DEFAULT 0,
  request_id uuid REFERENCES customer_requests(id) ON DELETE SET NULL, user_id uuid REFERENCES app_users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS finance_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), amount numeric NOT NULL,
  description text NOT NULL, category text NOT NULL, date timestamptz NOT NULL DEFAULT now(),
  type text NOT NULL CHECK (type IN ('income','expense')), created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS daily_expenses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), amount numeric NOT NULL,
  description text NOT NULL, category text NOT NULL, date timestamptz NOT NULL DEFAULT now(),
  payment_method text NOT NULL DEFAULT 'Cash', created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS customer_requests_created_at_idx ON customer_requests(created_at DESC);
CREATE INDEX IF NOT EXISTS properties_created_at_idx ON properties(created_at DESC);
CREATE INDEX IF NOT EXISTS receipts_created_at_idx ON receipts(created_at DESC);
CREATE INDEX IF NOT EXISTS finance_records_date_idx ON finance_records(date);
CREATE INDEX IF NOT EXISTS daily_expenses_date_idx ON daily_expenses(date);
