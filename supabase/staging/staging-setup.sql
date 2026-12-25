-- All Aspects CRM STAGING: one script that sets up the whole staging database.
-- Paste all of it into the STAGING project's SQL Editor and press Run. Safe to run more than once.
-- When Supabase warns about a table without Row Level Security, choose "Run and enable RLS".
-- The last result shows a key: copy it into the function secret CRM_TICK_KEY on the STAGING project.

-- ===== All Aspects CRM - Supabase setup step 1.sql =====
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

-- ===== All Aspects CRM - Supabase setup step 2.sql =====
-- All Aspects CRM: Supabase setup, step 2 (needed by the sign-in version of the CRM)
-- Paste this whole file into Supabase > SQL Editor and press Run. It is safe to run more than once.

-- 1. Change some fields of one record without replacing the whole record.
--    Runs with the caller's own access, so the step 1 security rules still apply.
create or replace function public.doc_merge(p_col text, p_id text, p_patch jsonb) returns void
language plpgsql security invoker set search_path = public as $$
begin
  update public.docs set data = data || p_patch where col = p_col and id = p_id;
  if not found then
    raise exception 'That record no longer exists, or your login isn''t allowed to change it';
  end if;
end $$;
revoke execute on function public.doc_merge(text, text, jsonb) from public, anon;
grant  execute on function public.doc_merge(text, text, jsonb) to authenticated;

-- 2. Files (photos, videos, PDFs) open from a private-looking link with a long random name,
--    the same way they do in the CRM today. Only signed-in staff can upload.
update storage.buckets set public = true where id = 'crm-files';

-- Done. You should see: "Success. No rows returned".

-- ===== Estimate link setup.sql =====
-- All Aspects CRM: lets a client open their estimate link and accept or decline it without logging in.
-- Paste this whole script into Supabase > SQL Editor and press Run. Safe to run more than once.
-- A client can only see one estimate, and only by its private link. Nothing else in the CRM is opened up.

create or replace function public.pub_quote(p_id text) returns jsonb
language sql stable security definer set search_path = ''
as $fn$
  select jsonb_build_object(
    'quote', jsonb_build_object(
      'num', q.data->'num', 'status', q.data->'status', 'sentAt', q.data->'sentAt', 'created', q.data->'created',
      'notes', q.data->'notes', 'pdf', q.data->'pdf', 'contactId', q.data->'contactId',
      'items', coalesce((select jsonb_agg(jsonb_build_object('desc', i->'desc', 'qty', i->'qty', 'price', i->'price'))
                         from jsonb_array_elements(case when jsonb_typeof(q.data->'items') = 'array' then q.data->'items' else '[]'::jsonb end) i), '[]'::jsonb)),
    'contact', (select jsonb_build_object('name', c.data->'name', 'address', c.data->'address')
                from public.docs c where c.col = 'contacts' and c.id = q.data->>'contactId'),
    'settings', (select jsonb_build_object('biz', s.data->'biz', 'abn', s.data->'abn', 'phone', s.data->'phone', 'email', s.data->'email',
                                           'address', s.data->'address', 'website', s.data->'website', 'gst', s.data->'gst')
                 from public.docs s where s.col = 'settings' and s.id = 'main'))
  from public.docs q
  where q.col = 'quotes' and q.id = p_id and length(p_id) between 8 and 40
    and coalesce(q.data->>'status', 'draft') <> 'draft';
$fn$;

create or replace function public.pub_quote_answer(p_id text, p_accept boolean) returns jsonb
language plpgsql security definer set search_path = ''
as $fn$
declare
  q jsonb; cid text; cname text; st text; ms bigint; total numeric; ref text; txt text;
begin
  if p_id is null or p_accept is null or length(p_id) not between 8 and 40 then return jsonb_build_object('ok', false); end if;
  select data into q from public.docs where col = 'quotes' and id = p_id for update;
  if q is null then return jsonb_build_object('ok', false); end if;
  st := coalesce(q->>'status', 'draft');
  if st = 'draft' then return jsonb_build_object('ok', false); end if;
  if st in ('approved', 'converted', 'declined') then return jsonb_build_object('ok', true, 'status', st, 'already', true); end if;
  ms := floor(extract(epoch from clock_timestamp()) * 1000)::bigint;
  cid := q->>'contactId';
  select data->>'name' into cname from public.docs where col = 'contacts' and id = cid;
  select coalesce(sum(coalesce(nullif(i->>'qty', '')::numeric, 0) * coalesce(nullif(i->>'price', '')::numeric, 0)), 0) into total
    from jsonb_array_elements(case when jsonb_typeof(q->'items') = 'array' then q->'items' else '[]'::jsonb end) i;
  ref := case when coalesce(q->>'num', '') <> '' then 'Q-' || (q->>'num') else 'Estimate' end;
  update public.docs set updated_at = now(), data = data || case when p_accept
      then jsonb_build_object('status', 'approved', 'approvedAt', ms, 'approvedVia', 'online')
      else jsonb_build_object('status', 'declined', 'declinedAt', ms, 'declinedVia', 'online') end
    where col = 'quotes' and id = p_id;
  txt := coalesce(nullif(cname, ''), 'A client') || case when p_accept then ' accepted' else ' declined' end || ' estimate ' || ref
         || ' (' || to_char(total, 'FM$999,999,990.00') || ') online';
  insert into public.docs (col, id, data, updated_at) values
    ('alerts', 'p' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 14),
      jsonb_build_object('ts', ms, 'text', txt, 'contactId', cid, 'quoteId', p_id, 'read', false, 'kind', case when p_accept then 'accepted' else 'declined' end), now()),
    ('acts', 'p' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 14),
      jsonb_build_object('type', 'quote', 'contactId', cid, 'text', case when p_accept then 'Accepted' else 'Declined' end || ' estimate ' || ref || ' online', 'ts', ms, 'dir', 'in'), now());
  if not p_accept and cid is not null then
    update public.docs set updated_at = now(), data = data || jsonb_build_object('stage', 'nurture', 'stageAt', ms) where col = 'contacts' and id = cid;
  end if;
  return jsonb_build_object('ok', true, 'status', case when p_accept then 'approved' else 'declined' end);
end
$fn$;

revoke all on function public.pub_quote(text) from public;
revoke all on function public.pub_quote_answer(text, boolean) from public;
grant execute on function public.pub_quote(text) to anon, authenticated;
grant execute on function public.pub_quote_answer(text, boolean) to anon, authenticated;

create schema if not exists crm_private;
-- ===== Server automations setup.sql =====
-- All Aspects CRM: run the automations on the server every minute.
-- Paste this whole script into Supabase > SQL Editor and press Run. It is safe to run more than once.
-- It makes its own private key. Copy the key from the result box straight into the
-- function's secret called CRM_TICK_KEY. Do not paste the key anywhere else.

create extension if not exists pg_cron with schema pg_catalog;
grant usage on schema cron to postgres;
grant all privileges on all tables in schema cron to postgres;
create extension if not exists pg_net with schema extensions;

create schema if not exists crm_private;
revoke all on schema crm_private from public, anon, authenticated;
create table if not exists crm_private.tick (id int primary key default 1 check (id = 1), key text not null);
revoke all on crm_private.tick from public, anon, authenticated;
insert into crm_private.tick (id, key)
  values (1, replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''))
  on conflict (id) do nothing;

do $$ begin
  perform cron.unschedule('crm-tick');
exception when others then null;
end $$;

select cron.schedule(
  'crm-tick',
  '* * * * *',
  $job$
  select net.http_post(
    url := 'https://rnzjxndyoshheijjkire.supabase.co/functions/v1/crm-tick',
    body := '{}'::jsonb,
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-crm-key', (select key from crm_private.tick where id = 1)),
    timeout_milliseconds := 120000
  );
  $job$
);


-- ===== Email sending setup.sql =====
-- All Aspects CRM: send emails the moment they are created, instead of waiting for the next minute.
-- Paste this whole script into Supabase > SQL Editor and press Run. Safe to run more than once.
-- It shows no key and creates no table.

grant usage on schema public to service_role;
grant select, insert, update, delete on public.docs to service_role;

create or replace function crm_private.mail_kick() returns trigger
language plpgsql security definer set search_path = ''
as $fn$
begin
  if (tg_op = 'INSERT' and new.col = 'acts' and new.data->>'type' = 'email' and new.data->>'dir' = 'out' and (new.data->'mail') is null)
     or (new.col = 'settings' and new.id = 'mailtest') then
    perform net.http_post(
      url := 'https://rnzjxndyoshheijjkire.supabase.co/functions/v1/crm-tick',
      body := '{"only":"send"}'::jsonb,
      headers := jsonb_build_object('Content-Type', 'application/json', 'x-crm-key', (select key from crm_private.tick where id = 1)),
      timeout_milliseconds := 60000
    );
  end if;
  return new;
exception when others then
  return new;
end
$fn$;

drop trigger if exists crm_mail_kick on public.docs;
create trigger crm_mail_kick after insert or update on public.docs
  for each row execute function crm_private.mail_kick();


-- The private key for the timer. Copy it into the function secret CRM_TICK_KEY on the STAGING project. Do not paste it anywhere else.
select key as "Copy this into the secret CRM_TICK_KEY" from crm_private.tick where id = 1;
