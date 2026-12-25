-- Apply only after participant registrations migration is verified.
create table if not exists public.programme_sessions (
 id uuid primary key default gen_random_uuid(),
 programme text not null check (programme in ('member_meditation','public_meditation','live_teaching')),
 title text not null check (char_length(title) between 1 and 160),
 starts_at timestamptz not null,
 cancelled_at timestamptz,
 created_at timestamptz not null default now()
);
create table if not exists public.programme_attendance (
 session_id uuid not null references public.programme_sessions(id),
 participant_id uuid not null references public.participant_registrations(id),
 status text not null check (status in ('attended','absent','excused')),
 recorded_at timestamptz not null default now(),
 recorded_by uuid not null,
 primary key(session_id,participant_id)
);
create table if not exists public.programme_reminders (
 session_id uuid not null references public.programme_sessions(id),
 participant_id uuid not null references public.participant_registrations(id),
 scheduled_at timestamptz not null,
 status text not null default 'pending' check (status in ('pending','sending','sent','failed','cancelled')),
 sent_at timestamptz,
 primary key(session_id,participant_id)
);
alter table public.programme_sessions enable row level security;
alter table public.programme_attendance enable row level security;
alter table public.programme_reminders enable row level security;
revoke all on public.programme_sessions, public.programme_attendance, public.programme_reminders from public, anon, authenticated;
grant select,insert,update on public.programme_sessions, public.programme_attendance, public.programme_reminders to service_role;
create index if not exists programme_reminders_due_idx on public.programme_reminders(scheduled_at) where status='pending';
-- No sessions, reminder jobs or messages are created by this migration.
