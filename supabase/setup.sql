-- ParcelWay shared shipment database + secure admin write access.
-- Run this whole file once in Supabase: SQL Editor -> New query -> Run.

create table if not exists public.shipments (
  id uuid primary key default gen_random_uuid(),
  tracking_number text not null unique,
  shipment_data jsonb not null default '{}'::jsonb,
  status text not null default 'Shipment information received',
  current_location text not null default '',
  progress integer not null default 0 check (progress between 0 and 100),
  history jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.shipments enable row level security;

-- Only signed-in administrators can list or change the shipment database.
drop policy if exists "Admins can read shipments" on public.shipments;
create policy "Admins can read shipments" on public.shipments
  for select to authenticated using (true);

drop policy if exists "Admins can create shipments" on public.shipments;
create policy "Admins can create shipments" on public.shipments
  for insert to authenticated with check (true);

drop policy if exists "Admins can update shipments" on public.shipments;
create policy "Admins can update shipments" on public.shipments
  for update to authenticated using (true) with check (true);

drop policy if exists "Admins can delete shipments" on public.shipments;
create policy "Admins can delete shipments" on public.shipments
  for delete to authenticated using (true);

grant select, insert, update, delete on public.shipments to authenticated;
revoke all on public.shipments from anon;

-- Public customers can look up only the tracking number they provide.
-- This avoids exposing the full shipment table through the public website.
create or replace function public.lookup_shipment(p_tracking_number text)
returns table (
  id uuid,
  tracking_number text,
  shipment_data jsonb,
  status text,
  current_location text,
  progress integer,
  history jsonb,
  created_at timestamptz
)
language sql
security definer
set search_path = public
stable
as $$
  select s.id, s.tracking_number, s.shipment_data, s.status,
         s.current_location, s.progress, s.history, s.created_at
  from public.shipments s
  where lower(s.tracking_number) = lower(trim(p_tracking_number))
  limit 1;
$$;

grant execute on function public.lookup_shipment(text) to anon, authenticated;
