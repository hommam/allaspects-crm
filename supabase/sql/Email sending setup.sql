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
      url := 'https://orlrhlsvsnstbabqwsmg.supabase.co/functions/v1/crm-tick',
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
