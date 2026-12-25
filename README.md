# All Aspects Landscapes CRM

The files for the CRM at https://crm.allaspectslandscape.com.au

## What is where

- `site/` : the website itself. Cloudflare Pages publishes this folder. Anything changed here goes live.
- `site/config.js` : the Supabase address and Publishable key for the live CRM. This key is public by design. No passwords or secret keys belong in this repository.
- `src/` : the source the site is built from (the single-page app, the hosting layer and the build script).
- `supabase/functions/` : the two server functions (`crm-tick` runs automations and sends email, `crm-login` handles staff invites and password resets). These are pasted into Supabase by hand.
- `supabase/sql/` : the database scripts that have been run on the Supabase project, in the order they were run.

## Cloudflare Pages settings

- Framework preset: None
- Build command: (leave empty)
- Build output directory: `site`
- Production branch: `main`

## Rules

- Never commit passwords, the Supabase secret key, the database connection string or the Resend API key.
- The client data lives in Supabase, not here.
