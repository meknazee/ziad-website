create type public.app_role as enum ('admin');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "users read own roles" on public.user_roles for select to authenticated
  using (user_id = (select auth.uid()));

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

-- coach z's account becomes admin once its email is confirmed
create or replace function public.assign_coach_admin()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if lower(new.email) = 'coach.ziad@pm.me' and new.email_confirmed_at is not null then
    insert into public.user_roles (user_id, role) values (new.id, 'admin')
    on conflict (user_id, role) do nothing;
  end if;
  return new;
end $$;
revoke execute on function public.assign_coach_admin() from public, anon, authenticated;
create trigger assign_coach_admin
  after insert or update of email_confirmed_at, email on auth.users
  for each row execute function public.assign_coach_admin();

create table public.gift_cards (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  order_token uuid not null unique default gen_random_uuid(),
  lesson_type text not null check (lesson_type in ('private-60', 'private-90', 'semi-private-60')),
  lesson_count integer not null check (lesson_count in (1, 3, 6)),
  amount_cents integer not null check (amount_cents > 0),
  buyer_name text not null,
  buyer_email text not null,
  buyer_phone text not null default '',
  player_name text not null,
  note text not null default '',
  payment_method text not null check (payment_method in ('zelle', 'venmo')),
  payment_status text not null default 'awaiting_payment' check (payment_status in ('awaiting_payment', 'paid', 'cancelled')),
  lessons_used integer not null default 0 check (lessons_used >= 0),
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  check (lessons_used <= lesson_count)
);
create index gift_cards_created_at_idx on public.gift_cards (created_at desc);
grant select, update on public.gift_cards to authenticated;
grant all on public.gift_cards to service_role;
alter table public.gift_cards enable row level security;
create policy "admin reads gift cards" on public.gift_cards for select to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));
create policy "admin updates gift cards" on public.gift_cards for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));

-- price in cents: per-lesson rate x lessons, the 6-lesson card is charged as 5
create or replace function public.gift_card_amount_cents(_lesson_type text, _lesson_count integer)
returns integer language sql immutable set search_path = public as $$
  select (case _lesson_type
            when 'private-60' then 14000
            when 'private-90' then 21000
            when 'semi-private-60' then 18000
          end)
       * (case _lesson_count when 1 then 1 when 3 then 3 when 6 then 5 end)
$$;

create or replace function public.create_gift_card(
  _lesson_type text, _lesson_count integer, _buyer_name text, _buyer_email text,
  _buyer_phone text, _player_name text, _note text, _payment_method text
) returns json language plpgsql security definer set search_path = public as $$
declare
  _amount integer := public.gift_card_amount_cents(_lesson_type, _lesson_count);
  _alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  _bytes bytea;
  _code text;
  _row public.gift_cards;
  _i integer;
begin
  if _amount is null then raise exception 'invalid lesson type or card size'; end if;
  if _payment_method not in ('zelle', 'venmo') then raise exception 'invalid payment method'; end if;
  _buyer_name := btrim(coalesce(_buyer_name, ''));
  _buyer_email := lower(btrim(coalesce(_buyer_email, '')));
  _buyer_phone := btrim(coalesce(_buyer_phone, ''));
  _player_name := btrim(coalesce(_player_name, ''));
  _note := btrim(coalesce(_note, ''));
  if char_length(_buyer_name) not between 1 and 80 then raise exception 'invalid buyer name'; end if;
  if char_length(_player_name) not between 1 and 60 then raise exception 'invalid player name'; end if;
  if char_length(_buyer_email) > 200 or _buyer_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'invalid email'; end if;
  if char_length(_buyer_phone) > 30 then raise exception 'invalid phone'; end if;
  if char_length(_note) > 200 then raise exception 'note too long'; end if;

  loop
    _bytes := uuid_send(gen_random_uuid());
    _code := 'CZ-';
    for _i in 0..7 loop
      if _i = 4 then _code := _code || '-'; end if;
      _code := _code || substr(_alphabet, 1 + (get_byte(_bytes, _i + 8) % 32), 1);
    end loop;
    exit when not exists (select 1 from public.gift_cards where code = _code);
  end loop;

  insert into public.gift_cards (code, lesson_type, lesson_count, amount_cents, buyer_name, buyer_email, buyer_phone, player_name, note, payment_method)
  values (_code, _lesson_type, _lesson_count, _amount, _buyer_name, _buyer_email, _buyer_phone, _player_name, _note, _payment_method)
  returning * into _row;

  return json_build_object('order_token', _row.order_token, 'code', _row.code);
end $$;
revoke execute on function public.create_gift_card(text, integer, text, text, text, text, text, text) from public;
grant execute on function public.create_gift_card(text, integer, text, text, text, text, text, text) to anon, authenticated, service_role;

-- the buyer's private link: returns only their own order
create or replace function public.get_gift_card(_order_token uuid)
returns json language sql stable security definer set search_path = public as $$
  select json_build_object(
    'code', code, 'lesson_type', lesson_type, 'lesson_count', lesson_count,
    'amount_cents', amount_cents, 'buyer_name', buyer_name, 'player_name', player_name,
    'note', note, 'payment_method', payment_method, 'payment_status', payment_status,
    'lessons_used', lessons_used, 'created_at', created_at)
  from public.gift_cards where order_token = _order_token
$$;
revoke execute on function public.get_gift_card(uuid) from public;
grant execute on function public.get_gift_card(uuid) to anon, authenticated, service_role;