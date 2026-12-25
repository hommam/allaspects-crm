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
    url := 'https://orlrhlsvsnstbabqwsmg.supabase.co/functions/v1/crm-tick',
    body := '{}'::jsonb,
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-crm-key', (select key from crm_private.tick where id = 1)),
    timeout_milliseconds := 120000
  );
  $job$
);

select key as "Copy this into the secret CRM_TICK_KEY" from crm_private.tick where id = 1;
