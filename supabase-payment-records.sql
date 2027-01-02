-- GetMarketNexa: customer payment records
-- Run this in Supabase SQL Editor.
create table if not exists public.payment_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  customer_name text,
  customer_email text not null,
  plan_name text not null,
  amount numeric(12,2) not null check (amount >= 0),
  currency text not null,
  payment_status text not null default 'pending'
    check (payment_status in ('pending','succeeded','failed','refunded')),
  provider text,
  transaction_id text unique,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.payment_records enable row level security;

drop policy if exists "Owner can view payment records" on public.payment_records;
create policy "Owner can view payment records"
on public.payment_records
for select
to authenticated
using ((auth.jwt() ->> 'email') = 'getmarketnexa@gmail.com');

-- Do not add public INSERT or UPDATE policies.
-- A verified payment webhook must write records using a server-side
-- Supabase service-role key. Never put that key in index.html or app.js.
