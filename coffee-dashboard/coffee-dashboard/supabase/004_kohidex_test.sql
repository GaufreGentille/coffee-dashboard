-- Kohidex V1. Apply ONLY to a separate Supabase test project with community schema.
-- This migration is deliberately disabled and allowlisted by default. No production writes.
begin;
create schema if not exists kohidex_private;
revoke all on schema kohidex_private from public, anon, authenticated;
create table if not exists kohidex_private.settings (
 id boolean primary key default true check(id), enabled boolean not null default false
);
insert into kohidex_private.settings(id,enabled) values(true,false) on conflict(id) do nothing;
create table if not exists kohidex_private.test_members (
 user_id uuid primary key references auth.users(id) on delete cascade
);
create table if not exists kohidex_private.cards (
 id text primary key, season integer not null check(season>0), number text not null,
 tier smallint not null check(tier between 0 and 5), active boolean not null default false,
 unique(season,number)
);
create table if not exists kohidex_private.packs (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 season integer not null default 1, reward_key text not null, granted_at timestamptz not null default now(), opened_at timestamptz,
 unique(user_id,reward_key)
);
create index if not exists kohidex_packs_owner on kohidex_private.packs(user_id,opened_at);
create table if not exists kohidex_private.inventory (
 user_id uuid not null references auth.users(id) on delete cascade, card_id text not null references kohidex_private.cards(id),
 quantity integer not null check(quantity>0), first_obtained_at timestamptz not null default now(),
 primary key(user_id,card_id)
);
create table if not exists kohidex_private.pulls (
 pack_id uuid not null references kohidex_private.packs(id) on delete cascade, position smallint not null check(position between 1 and 5),
 card_id text not null references kohidex_private.cards(id), tier smallint not null check(tier between 0 and 5),
 primary key(pack_id,position),unique(pack_id,card_id)
);
alter table kohidex_private.settings enable row level security;
alter table kohidex_private.test_members enable row level security;
alter table kohidex_private.cards enable row level security;
alter table kohidex_private.packs enable row level security;
alter table kohidex_private.inventory enable row level security;
alter table kohidex_private.pulls enable row level security;
revoke all on all tables in schema kohidex_private from public,anon,authenticated;

-- Draw tiers are determined by actual card finishes; independent of agricultural rarity.
insert into kohidex_private.cards(id,season,number,tier,active) values
('typica',1,'001',0,true),
('bourbon',1,'002',3,true),
('caturra',1,'017',0,true),
('villa-sarchi',1,'026',0,true),
('maragogipe',1,'016',4,true),
('pacas',1,'008',0,true),
('pache',1,'030',0,true),
('mundo-novo',1,'022',0,true),
('catuai',1,'023',3,true),
('pacamara',1,'015',4,true),
('sl28',1,'018',2,true),
('sl34',1,'021',2,true),
('k7',1,'036',0,true),
('kent',1,'041',0,true),
('jackson-2-1257',1,'062',3,true),
('rume-sudan',1,'025',4,true),
('geisha-panama',1,'003',4,true),
('java',1,'020',3,true),
('bourbon-mayaguez-139',1,'039',4,true),
('bourbon-mayaguez-71',1,'063',0,true),
('hybride-de-timor',1,'060',4,true),
('catimor',1,'029',2,true),
('sarchimor',1,'061',2,true),
('t5296',1,'151',3,true),
('cuscatleco',1,'081',0,true),
('parainema',1,'031',2,true),
('limani',1,'083',3,true),
('iapar-59',1,'048',2,true),
('obata-red',1,'037',3,true),
('marsellesa',1,'033',2,true),
('ipr-107',1,'088',2,true),
('centroamericano',1,'034',4,true),
('milenio',1,'049',4,true),
('mundo-maya',1,'050',2,true),
('esperanza',1,'066',2,true),
('casiopea',1,'065',0,true),
('h3',1,'085',2,true),
('starmaya',1,'028',2,true),
('s795',1,'044',2,true),
('ab3-java',1,'090',2,true),
('anacafe-14',1,'043',3,true),
('batian',1,'032',3,true),
('bpl10-java',1,'091',0,true),
('caripe-criollo',1,'092',4,true),
('catigua-mg2',1,'054',0,true),
('catimor-129',1,'110',0,true),
('catisic',1,'082',2,true),
('costa-rica-95',1,'047',3,true),
('ec15-mundomex',1,'111',2,true),
('evaluna',1,'067',2,true),
('fronton',1,'112',1,true),
('harar-rwanda',1,'093',2,true),
('ihcafe-90',1,'074',3,true),
('ipr-103',1,'087',0,true),
('kartika-1',1,'089',3,true),
('kp423',1,'094',3,true),
('lempira',1,'068',0,true),
('mibirizi',1,'007',5,true),
('monte-claro',1,'113',2,true),
('nayarita',1,'086',4,true),
('nyasaland',1,'064',1,true),
('oro-azteca',1,'069',3,true),
('paraiso',1,'073',2,true),
('pop3303-21',1,'114',4,true),
('rab-c15',1,'152',2,true),
('ruiru-11',1,'027',2,true),
('s4808',1,'147',0,true),
('sl14',1,'051',3,true),
('sln-5b',1,'145',3,true),
('sln-6',1,'146',2,true),
('tekisic',1,'045',2,true),
('venecia',1,'084',2,true),
('laurina',1,'009',4,true),
('blue-mountain',1,'040',4,true),
('wush-wush',1,'024',5,true),
('pink-bourbon',1,'005',5,true),
('chiroso',1,'004',5,true),
('maracaturra',1,'042',2,true),
('castillo',1,'035',2,true),
('colombia',1,'080',4,true),
('icatu',1,'038',2,true),
('acaia',1,'046',0,true),
('yellow-bourbon',1,'019',2,true),
('74110',1,'052',4,true),
('74112',1,'053',2,true),
('74158',1,'070',2,true),
('sende',1,'104',1,true),
('limu-1',1,'102',3,true),
('bp-534',1,'095',2,true),
('bp-936',1,'010',2,true),
('bp-939',1,'096',0,true),
('brs-1216',1,'011',2,true),
('brs-2299',1,'097',3,true),
('brs-2314',1,'006',2,true),
('brs-2336',1,'098',2,true),
('brs-2357',1,'115',2,true),
('brs-3137',1,'116',3,true),
('brs-3193',1,'130',4,true),
('brs-3210',1,'131',4,true),
('brs-3213',1,'132',4,true),
('inifap-00-24',1,'133',0,true),
('inifap-00-28',1,'134',3,true),
('naro-kituza-robusta-1',1,'099',4,true),
('naro-kituza-robusta-10',1,'014',2,true),
('roubi-1',1,'117',2,true),
('roubi-2',1,'118',0,true),
('sa-237',1,'158',0,true),
('tr11',1,'057',2,true),
('tr4',1,'055',2,true),
('tr9',1,'056',0,true),
('trs1',1,'012',0,true),
('xanh-lun',1,'079',2,true),
('nemaya',1,'159',0,true),
('vitoria-incaper-8142',1,'013',1,true),
('emcaper-8151',1,'078',0,true),
('diamante-es8112',1,'059',3,true),
('marilandia-es-8143',1,'075',2,true),
('brs-ouro-preto',1,'058',4,true),
('jequitiba-es8122',1,'076',3,true),
('centenaria-es8132',1,'077',4,true),
('emcapa-8111',1,'153',4,true),
('conquista-es8152',1,'119',4,true),
('catuai-amarelo-iac-86',1,'140',4,true),
('catuai-amarelo-iac-30',1,'141',0,true),
('devamachy',1,'148',0,true),
('s-333',1,'149',2,true),
('icatu-nain',1,'144',0,true),
('catuai-vermelho-iac-99',1,'142',2,true),
('amarelo-de-botucatu',1,'143',4,true),
('garnica',1,'071',0,true),
('kona-typica',1,'072',4,true),
('741',1,'120',0,true),
('744',1,'121',2,true),
('7440',1,'109',2,true),
('7454',1,'122',0,true),
('7487',1,'123',3,true),
('74140',1,'124',1,true),
('74148',1,'125',3,true),
('74165',1,'126',2,true),
('754',1,'127',2,true),
('75227',1,'128',0,true),
('dessu',1,'129',3,true),
('7395',1,'150',4,true),
('ababuna',1,'100',4,true),
('melko-ch2',1,'101',2,true),
('gawe',1,'103',2,true),
('yachi',1,'105',3,true),
('wush-wush-7514',1,'106',4,true),
('merdacheriko',1,'107',2,true),
('bunowashi',1,'108',0,true)
on conflict(id) do nothing;

create or replace function kohidex_private.require_member() returns uuid
language plpgsql security invoker set search_path='' as $$
declare u uuid := auth.uid();
begin
 if u is null or not exists(select 1 from auth.users a where a.id=u and a.email_confirmed_at is not null and not coalesce(a.is_anonymous,false)) then
  raise exception 'Compte confirmé requis' using errcode='42501';
 end if;
 if not exists(select 1 from kohidex_private.settings s where s.id and s.enabled)
 or not exists(select 1 from kohidex_private.test_members m where m.user_id=u) then
  raise exception 'Kohidex : accès test non activé' using errcode='42501';
 end if;
 return u;
end $$;

-- Internal reward primitive: no authenticated caller can mint arbitrary packs.
create or replace function kohidex_private.grant_pack(p_user uuid,p_reward text,p_season integer default 1) returns void
language sql security invoker set search_path='' as $$
 insert into kohidex_private.packs(user_id,reward_key,season) values(p_user,p_reward,p_season)
 on conflict(user_id,reward_key) do nothing;
$$;

create or replace function kohidex_private.member_state() returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid := kohidex_private.require_member();
begin
 perform kohidex_private.grant_pack(u,'welcome:s01',1);
 return jsonb_build_object(
 'packs',coalesce((select jsonb_agg(jsonb_build_object('id',p.id,'season',p.season,'reward',p.reward_key,'opened_at',p.opened_at) order by p.granted_at,p.id) from kohidex_private.packs p where p.user_id=u),'[]'::jsonb),
 'cards',coalesce((select jsonb_agg(jsonb_build_object('id',i.card_id,'quantity',i.quantity) order by i.card_id) from kohidex_private.inventory i where i.user_id=u),'[]'::jsonb),
 'catalogue',coalesce((select jsonb_agg(c.id order by c.number) from kohidex_private.cards c where c.active and c.season=1),'[]'::jsonb));
end $$;

create or replace function kohidex_private.open_pack(p_pack uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid := kohidex_private.require_member(); p kohidex_private.packs%rowtype;
 picked text[] := array[]::text[]; chosen text; t smallint; slot integer; result jsonb;
begin
 -- Serialize a member's openings to prevent inventory lock-order deadlocks.
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(u::text, 701842));
 -- Serialize retries on the same pack and bind lookup to the authenticated owner.
 select * into p from kohidex_private.packs where id=p_pack and user_id=u for update;
 if not found then raise exception 'Booster introuvable' using errcode='42501'; end if;
 if p.opened_at is null then
  if (select count(*) from kohidex_private.cards c where c.active and c.season=p.season)<5 then
   raise exception 'Catalogue insuffisant';
  end if;
  for slot in 1..5 loop
   -- Independent weighted tier choice, renormalized over nonempty eligible tiers.
   -- Exponential race selects tiers in proportion to their weight.
   select w.tier into t from (values (0::smallint,55),(1::smallint,16),(2::smallint,15),(3::smallint,9),(4::smallint,4),(5::smallint,1)) w(tier,weight)
   where (slot<5 or w.tier>=2) and exists(select 1 from kohidex_private.cards c where c.active and c.season=p.season and c.tier=w.tier and not(c.id=any(picked)))
   order by -ln(1-pg_catalog.random())/w.weight limit 1;
   if not found then raise exception 'Aucun niveau de tirage éligible'; end if;
   select c.id into chosen from kohidex_private.cards c where c.active and c.season=p.season and c.tier=t and not(c.id=any(picked)) order by pg_catalog.random() limit 1;
   if not found then raise exception 'Aucune carte éligible'; end if;
   picked:=array_append(picked,chosen);
   insert into kohidex_private.pulls(pack_id,position,card_id,tier) values(p.id,slot,chosen,t);
   insert into kohidex_private.inventory(user_id,card_id,quantity) values(u,chosen,1)
   on conflict(user_id,card_id) do update set quantity=kohidex_private.inventory.quantity+1;
  end loop;
  update kohidex_private.packs set opened_at=now() where id=p.id;
 end if;
 -- Identical ordered history on retry. Entire write is one transaction.
 select jsonb_agg(jsonb_build_object('id',x.card_id,'tier',x.tier) order by x.position) into result from kohidex_private.pulls x where x.pack_id=p.id;
 if jsonb_array_length(coalesce(result,'[]'::jsonb))<>5 then raise exception 'Historique incomplet'; end if;
 return result;
end $$;

-- Public invoker wrappers; privileged implementation stays in non-exposed schema.
create or replace function public.ks_kohidex_state() returns jsonb
language sql security invoker set search_path='' as $$select kohidex_private.member_state()$$;
create or replace function public.ks_kohidex_open(p_pack uuid) returns jsonb
language sql security invoker set search_path='' as $$select kohidex_private.open_pack(p_pack)$$;
revoke all on all functions in schema kohidex_private from public,anon,authenticated;
grant usage on schema kohidex_private to authenticated;
grant execute on function kohidex_private.member_state(),kohidex_private.open_pack(uuid) to authenticated;
revoke all on function public.ks_kohidex_state(),public.ks_kohidex_open(uuid) from public,anon,authenticated;
grant execute on function public.ks_kohidex_state(),public.ks_kohidex_open(uuid) to authenticated;
commit;
