# BioMed CareerHub — deployable starter

A global biomedical-engineering job discovery dashboard. This is a **deployable starter**, not a claim that every job source or employer application route is already authorized or connected.

## What works after configuration
- Supabase email/password authentication and user profiles.
- Private CV storage bucket and profile metadata.
- Job listing dashboard, country/source filters, job details and original application links.
- CV-to-job keyword overlap score (transparent baseline, not an AI/clinical assessment).
- Application tracker for jobs the user records as applied.
- Scheduled ingestion from configured Adzuna and Jooble API credentials through a Supabase Edge Function.
- LinkedIn search links open LinkedIn's own job search; no LinkedIn scraping.

## Important limitations
1. Worldwide coverage depends on each source's API coverage, credentials, quotas and terms. No system can guarantee every job worldwide.
2. Adzuna and Jooble credentials are required. Do not put secrets in frontend files.
3. Many job boards only permit redirecting to the original posting. A "submit on our site to employer" flow requires an employer/ATS integration or an explicitly authorized employer email endpoint. This starter does **not** pretend a generic form submission reaches arbitrary employers.
4. Employer responses cannot be read from private inboxes automatically without an authorized email integration. Update application status manually for now.
5. Free tiers have quotas, pauses and storage limits. 24/7 availability and unlimited free operation are not guaranteed.
6. Scheduled collection is twice daily, not instantaneous real-time. New posts may appear between runs.

## Files
- `frontend/` — web app
- `supabase/migrations/` — database schema and row-level security
- `supabase/functions/ingest-jobs/` — server-side source connectors
- `.github/workflows/job-sync.yml` — scheduled trigger (08:00 and 14:00 Africa/Kampala)
- `scripts/` — local checks
- `docs/` — setup and source notes

## Setup order
See `docs/SETUP-A-TO-Z.md`. Do not skip secrets or database security steps.
