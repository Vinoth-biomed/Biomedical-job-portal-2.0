# Full setup: GitHub → Supabase → job sources → deployment

## Before you start
Create accounts at GitHub and Supabase. You will also need API credentials from Adzuna and/or Jooble. Their approval, coverage and quotas are controlled by those providers. Never send passwords, service-role keys or API secrets in chat or commit them to GitHub.

## Step 1 — GitHub upload
1. Create a private repository named `BioMed-CareerHub`.
2. Extract this ZIP on your computer.
3. Upload the **contents** of this folder to the repository root (so `frontend/`, `supabase/`, `.github/`, `docs/` are at root).
4. Commit the files.

## Step 2 — Supabase project and SQL
1. Create a Supabase project and save the database password securely.
2. Open **SQL Editor → New query**.
3. Open `supabase/migrations/001_init.sql`, copy all contents, paste, and Run.
4. Confirm tables `profiles`, `jobs`, `applications` and private storage bucket `cv-private` exist.
5. Authentication → Providers: enable Email. Configure email confirmation as desired.

**SQL count:** one migration SQL file in this starter. Do not upload the TypeScript function into SQL Editor.

## Step 3 — Frontend connection
1. Supabase Project Settings → API: copy Project URL and anon/public key.
2. Put them in `frontend/config.js`.
3. The anon key is intended for browser use with RLS enabled. Never use the `service_role` key in frontend.

## Step 4 — Edge Function deployment
Install Supabase CLI and Docker if required by the current CLI workflow. From repository root:
```bash
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase functions deploy ingest-jobs --no-verify-jwt
```
Set secrets:
```bash
supabase secrets set ADZUNA_APP_ID=... ADZUNA_APP_KEY=... JOOBLE_API_KEY=... INGEST_SECRET=...
```
Also ensure Supabase function runtime has its standard `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` values. Keep all secrets server-side.

## Step 5 — GitHub Actions schedule
In GitHub repository → Settings → Secrets and variables → Actions → New repository secret, add:
- `SUPABASE_INGEST_FUNCTION_URL` = `https://YOUR_PROJECT.supabase.co/functions/v1/ingest-jobs`
- `INGEST_SECRET` = same secret value configured in Supabase

The workflow runs at 05:00 and 11:00 UTC, which is 08:00 and 14:00 Africa/Kampala. GitHub scheduled jobs may be delayed and are not a guaranteed real-time clock. Use Actions → workflow_dispatch to test manually.

## Step 6 — Test data collection
Open Actions → Scheduled biomedical job sync → Run workflow. Check the run log. Then inspect the `jobs` table in Supabase and refresh the website. No jobs will arrive until at least one provider credential is valid and the provider returns matching listings.

## Step 7 — Deploy the website with GitHub Pages
The deployment workflow publishes the repository-root dashboard files (`index.html`, `styles.css`, `app.js`, `config.js`) to GitHub Pages. Merge the verified deployment branch into `main`, then open GitHub → Settings → Pages and select **GitHub Actions** as the build and deployment source if it is not already selected. The workflow runs automatically on pushes to `main` and can also be started manually from Actions. Wait for the deployment workflow to finish successfully before sharing the site URL.

## Step 8 — Test user workflow
1. Create a test account and sign in.
2. Save profile details and upload a small PDF/DOCX.
3. Confirm the CV appears in private storage.
4. Confirm imported jobs appear.
5. Open an original job link and verify it is still live.
6. Record an application and confirm it appears in the tracker.

## What still requires a separate integration
- CV text extraction and robust semantic/AI matching.
- Employer-side application submission (employer ATS/API or approved email route).
- Employer reply inbox integration (authorized mailbox connector).
- Additional job boards and country coverage.
- Monitoring, backups, rate-limit handling, abuse protection and production security review.

A job's original apply link is the safe default. The website cannot truthfully claim an employer received an application unless an employer integration returns a confirmed receipt.
