-- Stops the server timer. The CRM goes back to running automations only while it is open (within about 3 minutes).
select cron.unschedule('crm-tick');
