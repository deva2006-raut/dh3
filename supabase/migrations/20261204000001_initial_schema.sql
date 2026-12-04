-- ============================================================================
-- Our Little Apology — Initial Production Schema & Row Level Security
-- ============================================================================

create extension if not exists pgcrypto;

-- 1. Admin allowlist (owner-created accounts only; no public registration)
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

-- Helper function to check whether the current authenticated user is an admin
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select (
    coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'
    or exists (
      select 1
      from public.admin_users a
      where a.user_id = auth.uid()
    )
  );
$$;

create policy "Admins can view their own admin record"
  on public.admin_users
  for select
  to authenticated
  using (user_id = auth.uid());

-- 2. Visitor Sessions (created & verified exclusively by Edge Functions)
create table if not exists public.visitor_sessions (
  id uuid primary key default gen_random_uuid(),
  session_token_hash text not null unique,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);

create index if not exists idx_visitor_sessions_expires_at
  on public.visitor_sessions (expires_at);

alter table public.visitor_sessions enable row level security;
-- Intentionally NO public or authenticated policies: service_role only.

-- 3. Apology Responses (private; submitted via Edge Function, read only by admin)
create table if not exists public.apology_responses (
  id uuid primary key default gen_random_uuid(),
  visitor_session_id uuid references public.visitor_sessions(id) on delete set null,
  client_submission_id text unique,
  language text not null check (language in ('en', 'hi', 'mr')),
  answer_1 text not null check (char_length(answer_1) between 1 and 200),
  answer_2 text not null check (char_length(answer_2) between 1 and 200),
  answer_3 text not null check (char_length(answer_3) between 1 and 200),
  personal_message text check (personal_message is null or char_length(personal_message) <= 5000),
  quiz_answers jsonb,
  created_at timestamptz not null default now(),
  is_read boolean not null default false
);

create index if not exists idx_apology_responses_created_at
  on public.apology_responses (created_at desc);

create index if not exists idx_apology_responses_is_read
  on public.apology_responses (is_read);

alter table public.apology_responses enable row level security;

create policy "Only admins can read apology responses"
  on public.apology_responses
  for select
  to authenticated
  using (public.is_admin());

create policy "Only admins can update apology responses"
  on public.apology_responses
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Only admins can delete apology responses"
  on public.apology_responses
  for delete
  to authenticated
  using (public.is_admin());

-- 4. Notification Logs (tracks Resend email delivery & prevents duplicates)
create table if not exists public.notification_logs (
  id uuid primary key default gen_random_uuid(),
  response_id uuid not null references public.apology_responses(id) on delete cascade,
  recipient text not null,
  status text not null check (status in ('pending', 'sent', 'failed')),
  provider_message_id text,
  error_message text,
  created_at timestamptz not null default now()
);

create index if not exists idx_notification_logs_response_id
  on public.notification_logs (response_id, created_at desc);

alter table public.notification_logs enable row level security;

create policy "Only admins can read notification logs"
  on public.notification_logs
  for select
  to authenticated
  using (public.is_admin());

-- 5. Site Settings (non-secret display configuration such as countdown date)
create table if not exists public.site_settings (
  id uuid primary key default gen_random_uuid(),
  setting_key text not null unique,
  setting_value text,
  updated_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;

create policy "Anyone can read non-sensitive display settings"
  on public.site_settings
  for select
  to anon, authenticated
  using (setting_key in ('countdown_target_date', 'countdown_label'));

create policy "Only admins can insert site settings"
  on public.site_settings
  for insert
  to authenticated
  with check (public.is_admin());

create policy "Only admins can update site settings"
  on public.site_settings
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Only admins can delete site settings"
  on public.site_settings
  for delete
  to authenticated
  using (public.is_admin());

-- 6. Server-side Rate Limiting Store (service_role only)
create table if not exists public.auth_rate_limits (
  rate_key text primary key,
  attempts integer not null default 0,
  window_started_at timestamptz not null default now(),
  blocked_until timestamptz
);

alter table public.auth_rate_limits enable row level security;
-- Intentionally NO public policies: accessed exclusively by Edge Functions via service_role.
