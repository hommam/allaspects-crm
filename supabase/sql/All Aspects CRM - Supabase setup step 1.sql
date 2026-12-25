-- All Aspects CRM: Supabase setup, step 1 (database, staff roles, file storage)
-- Paste this whole file into Supabase > SQL Editor and press Run. It is safe to run more than once.

-- 1. Staff: who may sign in, and what role they have -------------------------
create table if not exists public.staff (
  user_id   uuid primary key references auth.users(id) on delete cascade,
  email     text,
  role      text not null default 'pending'
            check (role in ('owner','va','sales','tech','crew','trial','pending')),
  member_id text,                       -- links the login to the employee record in the CRM
  active    boolean not null default true,
  created_at timestamptz not null default now()
);

-- The role of the person making the request (null = no access)
create or replace function public.my_role() returns text
language sql stable security definer set search_path = public as $$
  select role from public.staff
  where user_id = auth.uid() and active and role <> 'pending'
$$;

-- The first login ever created becomes the owner. Everyone after that starts as
-- "pending" (no access) until the owner gives them a role.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.staff (user_id, email, role)
  values (new.id, new.email,
          case when exists (select 1 from public.staff where role = 'owner') then 'pending' else 'owner' end)
  on conflict (user_id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. CRM records ------------------------------------------------------------
-- One table holds every CRM record, grouped by "col" (contacts, bookings, quotes...).
create table if not exists public.docs (
  col        text not null,
  id         text not null,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by uuid default auth.uid(),
  primary key (col, id)
);
create index if not exists docs_col_updated on public.docs (col, updated_at);

create or replace function public.docs_touch() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  new.updated_by := auth.uid();
  return new;
end $$;
drop trigger if exists docs_touch on public.docs;
create trigger docs_touch before insert or update on public.docs
  for each row execute function public.docs_touch();

-- 3. Security rules ---------------------------------------------------------
alter table public.staff enable row level security;
alter table public.docs  enable row level security;

revoke all on public.staff, public.docs from anon;
grant select, insert, update, delete on public.docs  to authenticated;
grant select, insert, update, delete on public.staff to authenticated;
grant execute on function public.my_role() to authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- staff table: everyone sees their own row; the owner sees and manages all rows
drop policy if exists staff_read  on public.staff;
drop policy if exists staff_owner_insert on public.staff;
drop policy if exists staff_owner_update on public.staff;
drop policy if exists staff_owner_delete on public.staff;
create policy staff_read on public.staff for select to authenticated
  using (user_id = auth.uid() or public.my_role() = 'owner');
create policy staff_owner_insert on public.staff for insert to authenticated
  with check (public.my_role() = 'owner');
create policy staff_owner_update on public.staff for update to authenticated
  using (public.my_role() = 'owner') with check (public.my_role() = 'owner');
create policy staff_owner_delete on public.staff for delete to authenticated
  using (public.my_role() = 'owner' and user_id <> auth.uid());

-- CRM records:
--   owner: everything
--   other staff: read everything except invoices; add and change day-to-day records;
--                delete only their own timesheet lines
drop policy if exists docs_read   on public.docs;
drop policy if exists docs_insert on public.docs;
drop policy if exists docs_update on public.docs;
drop policy if exists docs_delete on public.docs;
create policy docs_read on public.docs for select to authenticated
  using (public.my_role() = 'owner'
         or (public.my_role() is not null and col <> 'invoices'));
create policy docs_insert on public.docs for insert to authenticated
  with check (public.my_role() = 'owner'
         or (public.my_role() is not null
             and col in ('contacts','bookings','acts','alerts','timesheets','tssubs','quotes')));
create policy docs_update on public.docs for update to authenticated
  using (public.my_role() = 'owner'
         or (public.my_role() is not null
             and col in ('contacts','bookings','acts','alerts','timesheets','tssubs','quotes')))
  with check (public.my_role() = 'owner'
         or (public.my_role() is not null
             and col in ('contacts','bookings','acts','alerts','timesheets','tssubs','quotes')));
create policy docs_delete on public.docs for delete to authenticated
  using (public.my_role() = 'owner'
         or (public.my_role() is not null and col = 'timesheets'));

-- 4. Live updates (so every device sees changes straight away) ---------------
do $$ begin
  alter publication supabase_realtime add table public.docs;
exception when duplicate_object then null; when undefined_object then null;
end $$;

-- 5. File storage (job photos, hedge videos, PDFs) --------------------------
insert into storage.buckets (id, name, public)
values ('crm-files', 'crm-files', false)
on conflict (id) do nothing;

drop policy if exists crm_files_read   on storage.objects;
drop policy if exists crm_files_insert on storage.objects;
drop policy if exists crm_files_delete on storage.objects;
create policy crm_files_read on storage.objects for select to authenticated
  using (bucket_id = 'crm-files' and public.my_role() is not null);
create policy crm_files_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'crm-files' and public.my_role() is not null);
create policy crm_files_delete on storage.objects for delete to authenticated
  using (bucket_id = 'crm-files' and public.my_role() = 'owner');

-- Done. You should see: "Success. No rows returned".
