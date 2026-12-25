-- All Aspects CRM: check that Supabase has everything the CRM needs.
-- This only reads. It changes nothing. Paste into SQL Editor and press Run.
with c(n, item, ok, detail) as (
  select 1, 'Staff table', to_regclass('public.staff') is not null, 'from step 1'
  union all select 2, 'Records table', to_regclass('public.docs') is not null, 'from step 1'
  union all select 3, 'Security switched on for both tables',
      (select count(*) = 2 from pg_class where oid in (to_regclass('public.staff'), to_regclass('public.docs')) and relrowsecurity), 'from step 1'
  union all select 4, 'Access rules on records (need 4)',
      (select count(*) = 4 from pg_policies where schemaname = 'public' and tablename = 'docs'),
      (select count(*)::text || ' found' from pg_policies where schemaname = 'public' and tablename = 'docs')
  union all select 5, 'Access rules on staff (need 4)',
      (select count(*) = 4 from pg_policies where schemaname = 'public' and tablename = 'staff'),
      (select count(*)::text || ' found' from pg_policies where schemaname = 'public' and tablename = 'staff')
  union all select 6, 'Role lookup function', to_regprocedure('public.my_role()') is not null, 'from step 1'
  union all select 7, 'First login becomes owner (trigger)',
      exists (select 1 from pg_trigger where tgname = 'on_auth_user_created' and not tgisinternal), 'from step 1'
  union all select 8, 'Live updates on records',
      exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'docs'), 'from step 1'
  union all select 9, 'File store exists',
      exists (select 1 from storage.buckets where id = 'crm-files'), 'from step 1'
  union all select 10, 'File rules (need 3)',
      (select count(*) = 3 from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname like 'crm_files_%'),
      (select count(*)::text || ' found' from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname like 'crm_files_%')
  union all select 11, 'Signed-in staff can reach the records table',
      has_table_privilege('authenticated', 'public.docs', 'select') and not has_table_privilege('anon', 'public.docs', 'select'), 'public visitors must have no access'
  union all select 12, 'STEP 2: change-one-field function', to_regprocedure('public.doc_merge(text,text,jsonb)') is not null, 'from step 2'
  union all select 13, 'STEP 2: file links switched on',
      coalesce((select public from storage.buckets where id = 'crm-files'), false), 'from step 2'
  union all select 14, 'Your login exists', (select count(*) > 0 from auth.users),
      (select count(*)::text || ' login(s)' from auth.users)
  union all select 15, 'One owner is set',
      (select count(*) = 1 from public.staff where role = 'owner'),
      coalesce((select string_agg(email, ', ') from public.staff where role = 'owner'), 'no owner yet')
  union all select 16, 'Every login has a staff row',
      (select count(*) = 0 from auth.users u where not exists (select 1 from public.staff s where s.user_id = u.id)),
      (select count(*)::text || ' login(s) without one' from auth.users u where not exists (select 1 from public.staff s where s.user_id = u.id))
)
select n as "#", item as "Check", case when ok then 'OK' else 'MISSING' end as "Result", detail as "Detail" from c order by n;
