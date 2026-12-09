-- Blocked dates ("closed dates") for The O' Apartments.
-- A row marks nights when no suite can be booked. start_date and end_date are
-- inclusive nights; a guest checks out on the morning after end_date.

create table if not exists public.closed_dates (
  id uuid primary key default gen_random_uuid(),
  start_date date not null,
  end_date date not null,
  reason text not null default 'Closed for bookings',
  created_at timestamptz not null default now(),
  constraint closed_dates_range check (end_date >= start_date)
);

create index if not exists closed_dates_range_idx on public.closed_dates (start_date, end_date);

alter table public.closed_dates enable row level security;

-- Guests can read the blocked dates so the booking calendar can refuse them.
-- Writes go through the server-side admin client (service role bypasses RLS).
drop policy if exists "closed dates public read" on public.closed_dates;
create policy "closed dates public read" on public.closed_dates
  for select to anon, authenticated
  using (true);

-- Oapartment asked to lock 22–23 December 2026 off the calendar.
insert into public.closed_dates (start_date, end_date, reason)
select date '2026-12-22', date '2026-12-23', 'Closed for bookings'
where not exists (
  select 1 from public.closed_dates
  where start_date = date '2026-12-22' and end_date = date '2026-12-23'
);
