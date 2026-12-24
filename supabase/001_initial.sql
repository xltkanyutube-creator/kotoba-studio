-- Run once in Supabase SQL Editor. Contains no credentials.
begin;
create table if not exists public.kotoba_study (
 user_id uuid primary key references auth.users(id) on delete cascade,
 payload jsonb not null check (jsonb_typeof(payload)='object' and octet_length(payload::text)<=2000000),
 version bigint not null check (version>0), updated_at timestamptz not null default now()
);
create table if not exists public.kotoba_ai_requests (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 day date not null, created_at timestamptz not null default now(), finished boolean not null default false
);
create index if not exists kotoba_request_day on public.kotoba_ai_requests(day);
create index if not exists kotoba_request_user_time on public.kotoba_ai_requests(user_id,created_at);
alter table public.kotoba_study enable row level security;
alter table public.kotoba_ai_requests enable row level security;
-- No client role can read/write these tables. All calls go through verified server routes.
revoke all on public.kotoba_study, public.kotoba_ai_requests from anon,authenticated;
grant all on public.kotoba_study, public.kotoba_ai_requests to service_role;

create or replace function public.kotoba_save_study(p_user_id uuid,p_payload jsonb,p_expected_version bigint)
returns jsonb language plpgsql security definer set search_path='' as $$
declare v_version bigint;
begin
 if p_expected_version<0 or p_payload is null or jsonb_typeof(p_payload)<>'object' or octet_length(p_payload::text)>2000000 then raise exception 'Invalid study payload'; end if;
 if p_expected_version=0 then
  insert into public.kotoba_study(user_id,payload,version) values(p_user_id,p_payload,1) on conflict(user_id) do nothing returning version into v_version;
 else
  update public.kotoba_study set payload=p_payload,version=version+1,updated_at=now() where user_id=p_user_id and version=p_expected_version returning version into v_version;
 end if;
 return jsonb_build_object('version',v_version);
end;
$$;

create or replace function public.kotoba_reserve_ai(p_user_id uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare v_now timestamptz:=now(); v_day date:=(now() at time zone 'UTC')::date; v_id uuid;
begin
 -- Shared transaction lock makes daily checks and reservation atomic across server instances.
 perform pg_catalog.pg_advisory_xact_lock(917501);
 delete from public.kotoba_ai_requests where created_at<v_now-interval '7 days';
 if (select count(*) from public.kotoba_ai_requests where day=v_day)>=50 then return jsonb_build_object('reason','site_daily'); end if;
 if (select count(*) from public.kotoba_ai_requests where user_id=p_user_id and day=v_day)>=10 then return jsonb_build_object('reason','user_daily'); end if;
 if (select count(*) from public.kotoba_ai_requests where user_id=p_user_id and created_at>v_now-interval '1 minute')>=3 then return jsonb_build_object('reason','rate'); end if;
 if exists(select 1 from public.kotoba_ai_requests where user_id=p_user_id and not finished and created_at>v_now-interval '65 seconds') then return jsonb_build_object('reason','pending'); end if;
 insert into public.kotoba_ai_requests(user_id,day,created_at) values(p_user_id,v_day,v_now) returning id into v_id;
 return jsonb_build_object('id',v_id);
end;
$$;
revoke all on function public.kotoba_save_study(uuid,jsonb,bigint) from public,anon,authenticated;
revoke all on function public.kotoba_reserve_ai(uuid) from public,anon,authenticated;
grant execute on function public.kotoba_save_study(uuid,jsonb,bigint) to service_role;
grant execute on function public.kotoba_reserve_ai(uuid) to service_role;
commit;
