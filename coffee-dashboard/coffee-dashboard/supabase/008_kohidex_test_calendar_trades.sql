-- Test environment only. Apply after 006 and 007.
begin;
create table kohidex_private.mission_overrides(
 week date not null check(extract(isodow from week)=1),
 kind text not null check(kind in ('quiz','discovery')),
 title text not null, description text not null, href text, questions jsonb not null,
 edited_by uuid references auth.users(id) on delete set null, edited_at timestamptz not null default now(),primary key(week,kind)
);
create index on kohidex_private.mission_overrides(edited_by);
alter table kohidex_private.mission_overrides enable row level security;
create function kohidex_private.mission_for_week(w date,k text) returns kohidex_private.mission_templates
language sql stable set search_path='' as $$
 select m.kind,m.slot,coalesce(o.title,m.title),coalesce(o.description,m.description),case when o.kind is not null then o.href else m.href end,coalesce(o.questions,m.questions)
 from kohidex_private.mission_templates m left join kohidex_private.mission_overrides o on o.week=w and o.kind=k
 where m.kind=k and m.slot=mod((w-date '1970-01-05')/7,(select count(*)::int from kohidex_private.mission_templates t where t.kind=k))
$$;
create or replace function kohidex_private.current_mission(k text) returns kohidex_private.mission_templates language sql stable set search_path='' as $$select kohidex_private.mission_for_week(kohidex_private.reward_week(),k)$$;
create function kohidex_private.admin_mission(p_week date,p_kind text) returns jsonb language plpgsql security definer set search_path='' as $$
declare m kohidex_private.mission_templates;
begin perform kohidex_private.require_reward_admin();
 if p_week is null or extract(isodow from p_week)<>1 or p_week<date '2026-01-01' or p_week>kohidex_private.reward_week()+730 or p_kind is null or p_kind not in ('quiz','discovery') then raise exception 'Semaine ou mission invalide';end if;
 m:=kohidex_private.mission_for_week(p_week,p_kind);
 return to_jsonb(m)||jsonb_build_object('locked',p_week<=kohidex_private.reward_week(),'custom',exists(select 1 from kohidex_private.mission_overrides where week=p_week and kind=p_kind));
end $$;
create function kohidex_private.admin_bank() returns jsonb language plpgsql security definer set search_path='' as $$
begin perform kohidex_private.require_reward_admin();return (select jsonb_agg(to_jsonb(m) order by kind,slot) from kohidex_private.mission_templates m);end $$;
create function kohidex_private.admin_save_mission(p_week date,p_kind text,p_draft jsonb) returns void language plpgsql security definer set search_path='' as $$
declare u uuid:=kohidex_private.require_reward_admin(); q jsonb; qs jsonb; other kohidex_private.mission_templates; h text; clean jsonb:='[]'; t text; d text;
begin
 if p_week is null or extract(isodow from p_week)<>1 or p_week<=kohidex_private.reward_week() or p_week>kohidex_private.reward_week()+730 or p_kind is null or p_kind not in ('quiz','discovery') then raise exception 'Seules les semaines futures sont modifiables';end if;
 perform pg_advisory_xact_lock(hashtextextended('kohidex-calendar:'||p_week,701843));
 if p_draft is null then delete from kohidex_private.mission_overrides where week=p_week and kind=p_kind;return;end if;
 if jsonb_typeof(p_draft)<>'object' or octet_length(p_draft::text)>24000 then raise exception 'Contenu invalide';end if;
 t:=btrim(p_draft->>'title');d:=coalesce(p_draft->>'description','');qs:=p_draft->'questions';h:=p_draft->>'href';
 if t is null or length(t) not between 1 and 150 or length(d)>600 or coalesce(jsonb_typeof(qs),'')<>'array' then raise exception 'Contenu invalide';end if;
 if jsonb_array_length(qs)<>(case when p_kind='quiz' then 3 else 1 end) then raise exception 'Nombre de questions invalide';end if;
 if p_kind='discovery' then
 if h is null or not exists(select 1 from kohidex_private.cards c where c.active and h='/atlas-genetique/?cultivar='||c.id||'#detail') then raise exception 'Fiche inconnue';end if;
 else h:=null;end if;
 other:=kohidex_private.mission_for_week(p_week,case when p_kind='quiz' then 'discovery' else 'quiz' end);
 for q in select value from jsonb_array_elements(qs) loop
 if coalesce(jsonb_typeof(q->'prompt'),'')<>'string' or length(btrim(q->>'prompt')) not between 1 and 300 or coalesce(jsonb_typeof(q->'choices'),'')<>'array' or coalesce(q->>'answer','') not in ('0','1','2') then raise exception 'Question invalide';end if;
 if jsonb_array_length(q->'choices')<>3 or exists(select 1 from jsonb_array_elements(q->'choices') v where jsonb_typeof(v)<>'string' or length(btrim(v#>>'{}')) not between 1 and 200) or (select count(distinct lower(btrim(v))) from jsonb_array_elements_text(q->'choices') v)<>3 then raise exception 'Réponses invalides';end if;
 if exists(select 1 from jsonb_array_elements(other.questions||clean) x where lower(btrim(x->>'prompt'))=lower(btrim(q->>'prompt'))) then raise exception 'Question identique dans les missions de la semaine';end if;
 clean:=clean||jsonb_build_array(jsonb_build_object('id',gen_random_uuid(),'prompt',btrim(q->>'prompt'),'choices',q->'choices','answer',(q->>'answer')::int));
 end loop;
 insert into kohidex_private.mission_overrides(week,kind,title,description,href,questions,edited_by) values(p_week,p_kind,t,d,h,clean,u)
 on conflict(week,kind) do update set title=excluded.title,description=excluded.description,href=excluded.href,questions=excluded.questions,edited_by=u,edited_at=now();
end $$;
create table kohidex_private.trade_offers(
 id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade,
 offered text not null references kohidex_private.cards(id), wanted text not null references kohidex_private.cards(id),
 status text not null default 'open' check(status in ('open','accepted','cancelled')),
 accepted_by uuid references auth.users(id) on delete set null, created_at timestamptz not null default now(), expires_at timestamptz not null default now()+interval '7 days', resolved_at timestamptz,
 check(offered<>wanted)
);
create index on kohidex_private.trade_offers(owner_id,status);
create index on kohidex_private.trade_offers(accepted_by);
create index on kohidex_private.trade_offers(offered);
create index on kohidex_private.trade_offers(wanted);
create index on kohidex_private.trade_offers(status,expires_at);
alter table kohidex_private.trade_offers enable row level security;
create function kohidex_private.trade_state() returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=kohidex_private.require_member();
begin
 return coalesce((select jsonb_agg(to_jsonb(s) order by s.created_at desc) from (
 select t.id,t.offered,t.wanted,t.status,t.created_at,t.expires_at,t.resolved_at,t.owner_id=u as mine,coalesce(t.accepted_by=u,false) as received,
 (t.status='open' and t.expires_at>now() and coalesce(i.quantity,0)>1 and exists(select 1 from kohidex_private.test_members m where m.user_id=t.owner_id)) as available
 from kohidex_private.trade_offers t left join kohidex_private.inventory i on i.user_id=t.owner_id and i.card_id=t.offered
 where t.owner_id=u or t.accepted_by=u or (t.status='open' and t.expires_at>now() and i.quantity>1 and exists(select 1 from kohidex_private.test_members m where m.user_id=t.owner_id))
 order by (t.owner_id=u or t.accepted_by=u) desc nulls last,t.created_at desc limit 200
 ) s),'[]'::jsonb);
end $$;
create function kohidex_private.offer_trade(p_offer text,p_want text) returns uuid language plpgsql security definer set search_path='' as $$
declare u uuid:=kohidex_private.require_member(); result uuid;
begin
 perform pg_advisory_xact_lock(hashtextextended(u::text,701842));
 if p_offer is null or p_want is null or p_offer=p_want or (select count(*) from kohidex_private.cards where active and season=1 and id in(p_offer,p_want))<>2 then raise exception 'Cartes invalides';end if;
 if not exists(select 1 from kohidex_private.inventory where user_id=u and card_id=p_offer and quantity>1) then raise exception 'Un double est nécessaire';end if;
 if (select count(*) from kohidex_private.trade_offers where owner_id=u and status='open' and expires_at>now())>=10 then raise exception 'Maximum de dix offres actives';end if;
 if exists(select 1 from kohidex_private.trade_offers where owner_id=u and offered=p_offer and wanted=p_want and status='open' and expires_at>now()) then raise exception 'Offre déjà publiée';end if;
 insert into kohidex_private.trade_offers(owner_id,offered,wanted) values(u,p_offer,p_want) returning id into result;return result;
end $$;
create function kohidex_private.accept_trade(p_id uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=kohidex_private.require_member(); t kohidex_private.trade_offers; a bigint; b bigint;
begin
 select * into t from kohidex_private.trade_offers where id=p_id;
 if not found or t.owner_id=u then raise exception 'Offre indisponible';end if;
 a:=hashtextextended(u::text,701842);b:=hashtextextended(t.owner_id::text,701842);
 perform pg_advisory_xact_lock(least(a,b));perform pg_advisory_xact_lock(greatest(a,b));
 select * into t from kohidex_private.trade_offers where id=p_id for update;
 if not found then raise exception 'Offre indisponible';end if;
 if t.status='accepted' and t.accepted_by=u then return jsonb_build_object('accepted',true,'already',true);end if;
 if t.status<>'open' or t.expires_at<=now() or not exists(select 1 from kohidex_private.test_members m join auth.users au on au.id=m.user_id where m.user_id=t.owner_id and au.email_confirmed_at is not null and not coalesce(au.is_anonymous,false)) or (select count(*) from kohidex_private.cards where active and season=1 and id in(t.offered,t.wanted))<>2 then raise exception 'Offre indisponible';end if;
 update kohidex_private.inventory set quantity=quantity-1 where user_id=t.owner_id and card_id=t.offered and quantity>1;if not found then raise exception 'Double proposé indisponible';end if;
 update kohidex_private.inventory set quantity=quantity-1 where user_id=u and card_id=t.wanted and quantity>1;if not found then raise exception 'Tu dois posséder un double de la carte demandée';end if;
 insert into kohidex_private.inventory(user_id,card_id,quantity) values(u,t.offered,1),(t.owner_id,t.wanted,1) on conflict(user_id,card_id) do update set quantity=kohidex_private.inventory.quantity+1;
 update kohidex_private.trade_offers set status='accepted',accepted_by=u,resolved_at=now() where id=p_id;
 return jsonb_build_object('accepted',true);
end $$;
create function kohidex_private.cancel_trade(p_id uuid) returns void language plpgsql security definer set search_path='' as $$
declare u uuid:=kohidex_private.require_member();
begin perform pg_advisory_xact_lock(hashtextextended(u::text,701842));update kohidex_private.trade_offers set status='cancelled',resolved_at=now() where id=p_id and owner_id=u and status='open';if not found then raise exception 'Offre indisponible';end if;end $$;
revoke all on kohidex_private.mission_overrides,kohidex_private.trade_offers from public,anon,authenticated;
revoke all on function kohidex_private.mission_for_week(date,text) from public,anon,authenticated;
create function public.ks_kohidex_admin_mission(p_week date,p_kind text) returns jsonb language sql security invoker set search_path='' as $$select kohidex_private.admin_mission(p_week,p_kind)$$;
revoke all on function kohidex_private.admin_mission(date,text),public.ks_kohidex_admin_mission(date,text) from public,anon,authenticated;
grant execute on function kohidex_private.admin_mission(date,text),public.ks_kohidex_admin_mission(date,text) to authenticated;
create function public.ks_kohidex_admin_save_mission(p_week date,p_kind text,p_draft jsonb) returns void language sql security invoker set search_path='' as $$select kohidex_private.admin_save_mission(p_week,p_kind,p_draft)$$;
revoke all on function kohidex_private.admin_save_mission(date,text,jsonb),public.ks_kohidex_admin_save_mission(date,text,jsonb) from public,anon,authenticated;
grant execute on function kohidex_private.admin_save_mission(date,text,jsonb),public.ks_kohidex_admin_save_mission(date,text,jsonb) to authenticated;
create function public.ks_kohidex_admin_bank() returns jsonb language sql security invoker set search_path='' as $$select kohidex_private.admin_bank()$$;
revoke all on function kohidex_private.admin_bank(),public.ks_kohidex_admin_bank() from public,anon,authenticated;
grant execute on function kohidex_private.admin_bank(),public.ks_kohidex_admin_bank() to authenticated;
create function public.ks_kohidex_trades() returns jsonb language sql security invoker set search_path='' as $$select kohidex_private.trade_state()$$;
revoke all on function kohidex_private.trade_state(),public.ks_kohidex_trades() from public,anon,authenticated;
grant execute on function kohidex_private.trade_state(),public.ks_kohidex_trades() to authenticated;
create function public.ks_kohidex_offer_trade(p_offer text,p_want text) returns uuid language sql security invoker set search_path='' as $$select kohidex_private.offer_trade(p_offer,p_want)$$;
revoke all on function kohidex_private.offer_trade(text,text),public.ks_kohidex_offer_trade(text,text) from public,anon,authenticated;
grant execute on function kohidex_private.offer_trade(text,text),public.ks_kohidex_offer_trade(text,text) to authenticated;
create function public.ks_kohidex_accept_trade(p_id uuid) returns jsonb language sql security invoker set search_path='' as $$select kohidex_private.accept_trade(p_id)$$;
revoke all on function kohidex_private.accept_trade(uuid),public.ks_kohidex_accept_trade(uuid) from public,anon,authenticated;
grant execute on function kohidex_private.accept_trade(uuid),public.ks_kohidex_accept_trade(uuid) to authenticated;
create function public.ks_kohidex_cancel_trade(p_id uuid) returns void language sql security invoker set search_path='' as $$select kohidex_private.cancel_trade(p_id)$$;
revoke all on function kohidex_private.cancel_trade(uuid),public.ks_kohidex_cancel_trade(uuid) from public,anon,authenticated;
grant execute on function kohidex_private.cancel_trade(uuid),public.ks_kohidex_cancel_trade(uuid) to authenticated;
commit;
