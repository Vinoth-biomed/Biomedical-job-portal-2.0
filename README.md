# BioMed CareerHub

A global biomedical-engineering job discovery dashboard with Supabase authentication, profiles, private CV storage, job listings and an application tracker.

## Website files
The GitHub Pages website is built from the repository-root files:
- `index.html` — dashboard and account interface
- `styles.css` — Purple + White responsive styling
- `app.js` — authentication, profile, job search and application tracking
- `config.js` — browser-safe Supabase project URL and publishable key

The older `frontend/` directory is retained as a reference and is not the deployment target.

## Features after configuration
- Supabase email/password authentication and user profiles.
- Private CV storage bucket and profile metadata.
- Job listing dashboard, country/title search and original application links.
- CV-to-job keyword overlap score (a transparent baseline, not an AI assessment).
- Application tracker for jobs the user records as applied.
- Scheduled ingestion from configured Adzuna and Jooble API credentials through a Supabase Edge Function.
- LinkedIn search links open LinkedIn's own job search; no LinkedIn scraping.

## Important limitations
1. Worldwide coverage depends on source API coverage, credentials, quotas and terms. Every job worldwide cannot be guaranteed.
2. Adzuna and/or Jooble credentials are required. Never put provider secrets or Supabase service-role keys in frontend files.
3. Recording an application in this dashboard does not submit it to an employer. The original employer/ATS application link is used unless a separately authorized integration is built.
4. Employer responses are not read automatically.
5. Free tiers have quotas, pauses and storage limits. 24/7 availability and unlimited free operation are not guaranteed.
6. Scheduled collection runs twice daily, not instantaneously.

## Setup
Read `docs/SETUP-A-TO-Z.md` before deployment. Existing Supabase tables and storage should be preserved; do not rerun an already-applied migration blindly.
