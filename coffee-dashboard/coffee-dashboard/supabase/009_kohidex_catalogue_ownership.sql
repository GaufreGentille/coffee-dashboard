-- Catalogue colour is based only on the current member's own season 01 card IDs.
create or replace function kohidex_private.current_owned_cards()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $owned$
declare member_id uuid := kohidex_private.require_member();
begin
  return coalesce((
    select jsonb_agg(i.card_id order by c.number)
    from kohidex_private.inventory i
    join kohidex_private.cards c on c.id = i.card_id
    where i.user_id = member_id and i.quantity > 0 and c.season = 1 and c.active
  ), '[]'::jsonb);
end;
$owned$;

create or replace function public.ks_kohidex_owned_cards()
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $wrapper$ select kohidex_private.current_owned_cards() $wrapper$;

revoke all on function kohidex_private.current_owned_cards() from public, anon, authenticated;
revoke all on function public.ks_kohidex_owned_cards() from public, anon, authenticated;
grant execute on function kohidex_private.current_owned_cards() to authenticated;
grant execute on function public.ks_kohidex_owned_cards() to authenticated;
