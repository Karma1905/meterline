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

create index if not exists meterline_reports_public_id_idx
  on public.meterline_reports(public_id);

alter table public.meterline_reports enable row level security;
alter table public.meterline_leads enable row level security;

create policy "Public report records can be read"
  on public.meterline_reports
  for select
  using (true);

create policy "Leads require server access"
  on public.meterline_leads
  for all
  using (false)
  with check (false);
