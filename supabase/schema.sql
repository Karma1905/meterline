create table if not exists public.meterline_reports (
  id uuid primary key default gen_random_uuid(),
  public_id text unique not null,
  public_report jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.meterline_leads (
  id uuid primary key default gen_random_uuid(),
  report_id uuid references public.meterline_reports(id) on delete cascade,
  email text not null,
  company_name text,
  role text,
  monthly_llm_spend_band text,
  created_at timestamptz not null default now()
);

create table if not exists public.meterline_signups (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  signup_type text not null check (signup_type in ('price_alert', 'capacity_call')),
  created_at timestamptz not null default now()
);

create index if not exists meterline_reports_public_id_idx
  on public.meterline_reports(public_id);

alter table public.meterline_reports enable row level security;
alter table public.meterline_leads enable row level security;
alter table public.meterline_signups enable row level security;

-- Table grants and RLS are separate. The app accesses these tables only from
-- server routes using the Supabase secret/service-role key.
grant usage on schema public to service_role;
grant select, insert on public.meterline_reports to service_role;
grant insert on public.meterline_leads to service_role;
grant insert on public.meterline_signups to service_role;

create policy "Public report records can be read"
  on public.meterline_reports
  for select
  using (true);

create policy "Leads require server access"
  on public.meterline_leads
  for all
  using (false)
  with check (false);

create policy "Signups require server access"
  on public.meterline_signups
  for all
  using (false)
  with check (false);

create table if not exists public.meterline_rate_limits (
  key text primary key,
  window_started_at timestamptz not null,
  request_count integer not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.meterline_llm_daily_budget (
  budget_day date primary key,
  estimated_usd numeric(14, 8) not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.meterline_rate_limits enable row level security;
alter table public.meterline_llm_daily_budget enable row level security;

create or replace function public.meterline_consume_rate_limit(
  p_key text,
  p_window_seconds integer,
  p_max_requests integer
) returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  allowed boolean;
begin
  insert into public.meterline_rate_limits (key, window_started_at, request_count)
  values (p_key, now(), 1)
  on conflict (key) do update set
    window_started_at = case
      when meterline_rate_limits.window_started_at + make_interval(secs => p_window_seconds) <= now()
        then now()
      else meterline_rate_limits.window_started_at
    end,
    request_count = case
      when meterline_rate_limits.window_started_at + make_interval(secs => p_window_seconds) <= now()
        then 1
      else meterline_rate_limits.request_count + 1
    end,
    updated_at = now()
  returning request_count <= p_max_requests into allowed;
  return allowed;
end;
$$;

create or replace function public.meterline_reserve_llm_budget(
  p_budget_day date,
  p_estimated_usd numeric,
  p_cap_usd numeric
) returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  allowed boolean;
begin
  if p_estimated_usd < 0 or p_estimated_usd > p_cap_usd then
    return false;
  end if;
  insert into public.meterline_llm_daily_budget (budget_day, estimated_usd)
  values (p_budget_day, p_estimated_usd)
  on conflict (budget_day) do update set
    estimated_usd = meterline_llm_daily_budget.estimated_usd + excluded.estimated_usd,
    updated_at = now()
  where meterline_llm_daily_budget.estimated_usd + excluded.estimated_usd <= p_cap_usd
  returning true into allowed;
  return coalesce(allowed, false);
end;
$$;

create or replace function public.meterline_adjust_llm_budget(
  p_budget_day date,
  p_delta_usd numeric
) returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.meterline_llm_daily_budget
  set estimated_usd = greatest(0, estimated_usd + p_delta_usd), updated_at = now()
  where budget_day = p_budget_day;
  return found;
end;
$$;

grant execute on function public.meterline_consume_rate_limit(text, integer, integer) to service_role;
grant execute on function public.meterline_reserve_llm_budget(date, numeric, numeric) to service_role;
grant execute on function public.meterline_adjust_llm_budget(date, numeric) to service_role;
