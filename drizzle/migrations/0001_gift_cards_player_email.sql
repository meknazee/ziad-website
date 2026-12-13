alter table public.gift_cards add column player_email text not null default '';

alter table public.gift_cards
  alter column code set default ('CZ-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 16)));
comment on column public.gift_cards.code is 'DEPRECATED: gift codes are no longer shown or used; orders are matched by buyer name/email and player_email';

create function public.create_gift_card(
  _lesson_type text, _lesson_count integer, _buyer_name text, _buyer_email text, _buyer_phone text,
  _player_name text, _player_email text, _note text, _payment_method text)
returns json
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  _amount integer := public.gift_card_amount_cents(_lesson_type, _lesson_count);
  _token uuid;
begin
  if _amount is null then raise exception 'invalid lesson type or card size'; end if;
  if _payment_method not in ('zelle', 'venmo') then raise exception 'invalid payment method'; end if;
  _buyer_name := btrim(coalesce(_buyer_name, ''));
  _buyer_email := lower(btrim(coalesce(_buyer_email, '')));
  _buyer_phone := btrim(coalesce(_buyer_phone, ''));
  _player_name := btrim(coalesce(_player_name, ''));
  _player_email := lower(btrim(coalesce(_player_email, '')));
  _note := btrim(coalesce(_note, ''));
  if char_length(_buyer_name) not between 1 and 80 then raise exception 'invalid buyer name'; end if;
  if char_length(_player_name) not between 1 and 60 then raise exception 'invalid player name'; end if;
  if char_length(_buyer_email) > 200 or _buyer_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'invalid email'; end if;
  if char_length(_player_email) > 200 or _player_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'invalid player email'; end if;
  if char_length(_buyer_phone) > 30 then raise exception 'invalid phone'; end if;
  if char_length(_note) > 200 then raise exception 'note too long'; end if;

  insert into public.gift_cards (lesson_type, lesson_count, amount_cents, buyer_name, buyer_email, buyer_phone, player_name, player_email, note, payment_method)
  values (_lesson_type, _lesson_count, _amount, _buyer_name, _buyer_email, _buyer_phone, _player_name, _player_email, _note, _payment_method)
  returning order_token into _token;

  return json_build_object('order_token', _token);
end $function$;

revoke execute on function public.create_gift_card(text, integer, text, text, text, text, text, text, text) from public;
grant execute on function public.create_gift_card(text, integer, text, text, text, text, text, text, text) to anon, authenticated, service_role;

comment on function public.create_gift_card(text, integer, text, text, text, text, text, text) is 'DEPRECATED: kept only for the previously published page; use the version that takes _player_email';

create or replace function public.get_gift_card(_order_token uuid)
returns json
language sql
stable security definer
set search_path to 'public'
as $function$
  select json_build_object(
    'code', code, 'lesson_type', lesson_type, 'lesson_count', lesson_count,
    'amount_cents', amount_cents, 'buyer_name', buyer_name, 'buyer_email', buyer_email,
    'player_name', player_name, 'player_email', player_email,
    'note', note, 'payment_method', payment_method, 'payment_status', payment_status,
    'lessons_used', lessons_used, 'created_at', created_at)
  from public.gift_cards where order_token = _order_token
$function$;