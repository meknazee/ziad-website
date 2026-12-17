create table public.client_packages (
  id uuid primary key default gen_random_uuid(),
  client_name text not null check (char_length(btrim(client_name)) between 1 and 80),
  client_email text not null check (char_length(client_email) <= 200 and client_email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  client_phone text not null default '' check (char_length(client_phone) <= 30),
  player_name text not null default '' check (char_length(player_name) <= 80),
  category text not null default 'custom' check (category in ('private', 'clinic', 'masterclass', 'custom')),
  package_name text not null check (char_length(btrim(package_name)) between 1 and 120),
  session_minutes integer not null default 60 check (session_minutes between 15 and 240),
  sessions_total integer not null check (sessions_total between 1 and 200),
  sessions_used_at_start integer not null default 0 check (sessions_used_at_start >= 0),
  amount_cents integer not null default 0 check (amount_cents >= 0),
  payment_method text not null default '' check (char_length(payment_method) <= 30),
  purchased_on date not null default current_date,
  expires_on date,
  status text not null default 'active' check (status in ('active', 'paused', 'cancelled')),
  upcoming_focus text not null default '' check (char_length(upcoming_focus) <= 2000),
  coach_notes text not null default '' check (char_length(coach_notes) <= 2000),
  last_update_sent_at timestamptz,
  last_update_email_id text,
  created_at timestamptz not null default now(),
  constraint client_packages_used_within_total check (sessions_used_at_start <= sessions_total)
);

create table public.package_sessions (
  id uuid primary key default gen_random_uuid(),
  package_id uuid not null references public.client_packages(id) on delete cascade,
  session_date date not null default current_date,
  worked_on text not null default '' check (char_length(worked_on) <= 500),
  created_at timestamptz not null default now()
);

create index client_packages_client_email_idx on public.client_packages (client_email);
create index client_packages_purchased_idx on public.client_packages (purchased_on desc, id);
create index package_sessions_package_id_idx on public.package_sessions (package_id, session_date desc);

grant select, insert, update on public.client_packages to authenticated;
grant select, insert, update, delete on public.package_sessions to authenticated;
grant all on public.client_packages, public.package_sessions to service_role;

alter table public.client_packages enable row level security;
alter table public.package_sessions enable row level security;

create policy "admin manages client packages" on public.client_packages
  for all to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));

create policy "admin manages package sessions" on public.package_sessions
  for all to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));

-- a package can never have more sessions logged than it includes
create function public.check_package_session_limit()
returns trigger language plpgsql set search_path = public as $$
declare
  _total integer;
  _start integer;
  _logged integer;
begin
  select sessions_total, sessions_used_at_start into _total, _start
  from public.client_packages where id = new.package_id for update;
  if _total is null then raise exception 'package not found'; end if;
  select count(*) into _logged from public.package_sessions where package_id = new.package_id;
  if _start + _logged >= _total then
    raise exception 'all sessions in this package are already used';
  end if;
  return new;
end $$;

create trigger package_sessions_limit before insert on public.package_sessions
for each row execute function public.check_package_session_limit();

create function public.check_package_total()
returns trigger language plpgsql set search_path = public as $$
declare
  _logged integer;
begin
  select count(*) into _logged from public.package_sessions where package_id = new.id;
  if new.sessions_used_at_start + _logged > new.sessions_total then
    raise exception 'sessions used cannot exceed the sessions in the package';
  end if;
  return new;
end $$;

create trigger client_packages_total before update on public.client_packages
for each row execute function public.check_package_total();

revoke execute on function public.check_package_session_limit() from public, anon, authenticated;
revoke execute on function public.check_package_total() from public, anon, authenticated;