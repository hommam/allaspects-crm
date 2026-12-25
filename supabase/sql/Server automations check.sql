-- Run this any time to see whether the server is checking the automations.
select
  to_char(to_timestamp((data->>'at')::bigint / 1000) at time zone 'Australia/Sydney', 'Dy DD Mon HH24:MI:SS') as last_check_sydney,
  data->>'ok' as ok, data->>'ms' as took_ms, data->>'saved' as changes_saved, data->>'lastError' as last_problem
from public.docs where col = 'settings' and id = 'server';

-- The last 5 calls the timer made (200 = fine, 401 = the key does not match, 404 = function name is wrong).
select id, status_code, left(content::text, 160) as reply, created from net._http_response order by created desc limit 5;
