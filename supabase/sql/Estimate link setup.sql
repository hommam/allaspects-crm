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
