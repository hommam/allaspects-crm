-- Lets the server manage staff logins (invites, password resets) and include the staff list in backups.
grant select, insert, update on public.staff to service_role;
