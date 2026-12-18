-- Run ONLY against the isolated Kohidex-dev database, before adding real test accounts.
-- Synthetic identities and temporary activation are rolled back; never run against production.
begin;
insert into auth.users(id,email,email_confirmed_at,is_anonymous,aud,role,created_at,updated_at) values
('11111111-1111-4111-8111-111111111111','kohidex-test-a@example.invalid',now(),false,'authenticated','authenticated',now(),now()),
('22222222-2222-4222-8222-222222222222','kohidex-test-b@example.invalid',now(),false,'authenticated','authenticated',now(),now());
insert into kohidex_private.test_members(user_id) values ('11111111-1111-4111-8111-111111111111'),('22222222-2222-4222-8222-222222222222');
update kohidex_private.settings set enabled=true where id;
set local role authenticated;
select set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',true);
do $test$
declare s jsonb; p uuid; a jsonb; b jsonb; rejected boolean:=false;
begin
 s:=public.ks_kohidex_state();
 if jsonb_array_length(s->'packs')<>1 or jsonb_array_length(s->'catalogue')<>150 then raise exception 'Welcome/catalogue failed'; end if;
 s:=public.ks_kohidex_state();
 if jsonb_array_length(s->'packs')<>1 then raise exception 'Duplicate welcome'; end if;
 p:=(s->'packs'->0->>'id')::uuid;
 a:=public.ks_kohidex_open(p);b:=public.ks_kohidex_open(p);
 if a<>b or jsonb_array_length(a)<>5 or (select count(distinct x->>'id') from jsonb_array_elements(a) x)<>5 then raise exception 'Replay or distinct cards failed'; end if;
 s:=public.ks_kohidex_state();
 if (select sum((x->>'quantity')::int) from jsonb_array_elements(s->'cards') x)<>5 then raise exception 'Inventory failed'; end if;
 perform set_config('request.jwt.claim.sub','22222222-2222-4222-8222-222222222222',true);
 begin perform public.ks_kohidex_open(p); exception when insufficient_privilege then rejected:=true; end;
 if not rejected then raise exception 'Cross-account access accepted'; end if;
 s:=public.ks_kohidex_state();
 if jsonb_array_length(s->'cards')<>0 or jsonb_array_length(s->'packs')<>1 then raise exception 'Isolation failed'; end if;
end $test$;
reset role;
rollback;
