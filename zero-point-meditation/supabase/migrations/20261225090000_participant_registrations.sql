-- Additive foundation; deploy only after database review.
create table if not exists public.participant_registrations (
 id uuid primary key default gen_random_uuid(),
 created_at timestamptz not null default now(),
 full_name text not null check (char_length(full_name) between 1 and 120),
 email text not null check (char_length(email) between 3 and 254),
 programme text not null check (programme in ('member_meditation','public_meditation','live_teaching')),
 status text not null default 'interest' check (status in ('interest','confirmed','cancelled')),
 reminder_consent boolean not null default false,
 reminder_consent_at timestamptz,
 check (not reminder_consent or reminder_consent_at is not null)
);
alter table public.participant_registrations enable row level security;
revoke all on public.participant_registrations from public, anon, authenticated;
grant select, insert, update on public.participant_registrations to service_role;
create index if not exists participant_registrations_programme_idx on public.participant_registrations(programme, created_at);
