create table if not exists public.cendii_state (
  id smallint primary key check (id = 1),
  value jsonb not null
);
alter table public.cendii_state enable row level security;
revoke all on public.cendii_state from public;
