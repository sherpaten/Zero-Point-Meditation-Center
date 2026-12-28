-- Recovery records are separate from members and never indicate payment approval.
create table public.membership_registration_attempts (
  id uuid primary key,
  full_name text not null check (char_length(full_name) between 2 and 120),
  email text not null check (char_length(email) <= 254),
  phone text not null check (char_length(phone) between 1 and 40),
  country text not null check (char_length(country) between 1 and 100),
  membership_plan text not null check (membership_plan in ('yearly','benefactor','lifetime')),
  payment_method text not null check (payment_method in ('Zelle','Venmo')),
  proof_path text unique,
  member_id uuid unique references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);
alter table public.membership_registration_attempts enable row level security;
revoke all on public.membership_registration_attempts from public, anon, authenticated;
grant select on public.membership_registration_attempts to authenticated;
grant all on public.membership_registration_attempts to service_role;
create policy "Administrators can review registration attempts"
  on public.membership_registration_attempts for select to authenticated
  using ((select public.is_zpmc_admin()));
create index membership_attempts_open_idx on public.membership_registration_attempts(created_at desc)
  where completed_at is null;

-- Only the new workflow supplies an attempt ID; legacy clients keep their existing path.
-- An internal Auth trigger records the ledger atomically and requires a real uploaded receipt.
create or replace function public.complete_zpmc_membership_attempt()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  attempt public.membership_registration_attempts%rowtype;
  attempt_id text := new.raw_user_meta_data->>'membership_attempt_id';
  proof text := new.raw_user_meta_data->>'payment_proof_path';
  plan_label text;
  plan_amount numeric;
begin
  if coalesce(attempt_id, '') = '' then return new; end if;
  if attempt_id !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    raise exception 'Invalid membership application reference';
  end if;
  select * into attempt from public.membership_registration_attempts
    where id = attempt_id::uuid for update;
  if not found or attempt.completed_at is not null or lower(attempt.email) <> lower(coalesce(new.email,'')) or
     attempt.membership_plan <> coalesce(new.raw_user_meta_data->>'membership_plan','') or
     attempt.payment_method <> coalesce(new.raw_user_meta_data->>'payment_method','') or
     attempt.proof_path is null or attempt.proof_path is distinct from proof then
    raise exception 'Membership application could not be matched';
  end if;
  if not exists (select 1 from storage.objects where bucket_id='membership-payment-proofs' and name=proof) then
    raise exception 'Membership payment receipt has not been uploaded';
  end if;
  case attempt.membership_plan
    when 'yearly' then plan_label := 'Yearly Membership — $25/year (new-member offer: 2 years for $25)'; plan_amount := 25;
    when 'benefactor' then plan_label := 'Benefactor Membership — $500/year'; plan_amount := 500;
    when 'lifetime' then plan_label := 'Lifetime Membership — $3,000 one-time'; plan_amount := 3000;
  end case;
  insert into public.payment_records
    (source_ref,payment_type,payer_name,payer_email,amount,currency,payment_method,purpose,membership_plan,member_id,payment_proof_path,status)
  values
    ('membership:'||new.id,'membership',attempt.full_name,attempt.email,plan_amount,'USD',attempt.payment_method,'Community membership payment',plan_label,new.id,proof,'pending')
    on conflict (source_ref) do nothing;
  update public.membership_registration_attempts set member_id=new.id,completed_at=now() where id=attempt.id;
  return new;
end $$;
revoke all on function public.complete_zpmc_membership_attempt() from public, anon, authenticated;
create trigger zz_complete_zpmc_membership_attempt after insert on auth.users
  for each row execute function public.complete_zpmc_membership_attempt();
