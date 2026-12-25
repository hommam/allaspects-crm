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
