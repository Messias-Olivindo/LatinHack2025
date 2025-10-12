-- Extensão para gen_random_uuid()
create extension if not exists pgcrypto;

-- Organizations
create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  wallet_address text not null unique,
  name text not null,
  description text,
  category text not null,
  email text,
  phone text,
  website text,
  logo_url text,
  status text not null default 'active',
  balance_brl numeric(18,2) not null default 0,
  balance_dot numeric(18,8) not null default 0,
  total_received_brl numeric(18,2) not null default 0,
  total_received_dot numeric(18,8) not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Donors
create table if not exists public.donors (
  id uuid primary key default gen_random_uuid(),
  wallet_address text not null unique,
  name text not null,
  email text,
  phone text,
  avatar_url text,
  anonymous_by_default boolean not null default false,
  total_donated_brl numeric(18,2) not null default 0,
  total_donated_dot numeric(18,8) not null default 0,
  donation_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Donations
create table if not exists public.donations (
  id uuid primary key default gen_random_uuid(),
  donor_id uuid references public.donors(id) on delete set null,
  organization_id uuid not null references public.organizations(id) on delete cascade,
  amount numeric(18,8) not null,
  currency text not null check (currency in ('BRL','DOT')),
  amount_brl numeric(18,2) not null,
  amount_dot numeric(18,8) not null,
  message text,
  anonymous boolean not null default false,
  status text not null default 'pending' check (status in ('pending','confirmed','failed','refunded')),
  transaction_hash text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Withdrawals
create table if not exists public.withdrawals (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  amount numeric(18,8) not null,
  currency text not null check (currency in ('BRL','DOT')),
  amount_brl numeric(18,2) not null,
  amount_dot numeric(18,8) not null,
  bank_account text,
  bank_details jsonb,
  status text not null default 'pending' check (status in ('pending','processing','completed','rejected','cancelled')),
  transaction_hash text,
  rejection_reason text,
  estimated_completion timestamptz,
  completed_at timestamptz,
  cancelled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
