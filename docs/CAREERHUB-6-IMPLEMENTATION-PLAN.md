# BioMed CareerHub 6.0 — implementation plan

## Confirmed product direction
- Complete global biomedical careers platform.
- Free-tier-first hosting and database.
- Preserve the existing GitHub Pages frontend and current Supabase project until the owner explicitly approves a migration.
- Do not claim universal coverage: job availability depends on provider country coverage, credentials, API quotas and terms.

## Existing repository baseline (main)
- Static GitHub Pages UI in `index.html`, `styles.css`, `app.js`.
- Separate `Biomedical-job-portal-2.0` starter already contains Supabase email/password auth, profiles, private CV storage, jobs, application tracking, an Edge Function, and a scheduled GitHub Actions workflow.
- The current starter's Adzuna importer queries only six markets (GB, US, IN, AU, CA, ZA).
- The current Jooble importer assumes one key and an empty location. Jooble's current REST API guidance says API keys are country-domain-specific; one key does not provide worldwide access.
- Existing database migration `001_init.sql` must be preserved. Apply new migrations in order; never rerun or replace existing migrations on a live database.

## Target architecture
- Frontend: GitHub Pages (static HTML/CSS/JavaScript).
- Auth/database/storage: Supabase Free, protected with Row Level Security.
- Scheduled ingestion: GitHub Actions calling a Supabase Edge Function. Provider credentials stay in Supabase secrets.
- Job sources: official/approved APIs and employer career pages with original apply links. No unauthorized scraping and no fake/demo vacancies presented as live.
- Search: public browsing of published jobs; sign-in required for saved jobs, CV/profile, alerts and application tracker.
- Admin: role-protected job moderation, source monitoring and user/job management.

## Feature scope
### Public
- Global job search by keyword, country, region, job category, employment type, experience, remote/hybrid/on-site and date.
- Job detail page with employer/source, salary and currency when supplied, expiry, verification status and original apply link.
- Company directory and career resources.
- Clear labels for live, expired, unverified and sample records.

### Candidate
- Email registration/login and password reset.
- Candidate profile, skills, education, experience, country and profile visibility controls.
- Private PDF/DOCX CV upload, replace and delete.
- Save jobs, record external applications, update personal tracking status and notes.
- Daily/weekly job alerts (only after a compliant email-delivery provider is configured).
- Transparent keyword overlap score; do not market it as AI or a hiring decision.

### Admin
- Admin-only create/edit/publish/close jobs and verify source links.
- Manage categories and source configuration.
- View ingestion run health and duplicate/error counts.
- Assign roles through a trusted process; never allow a user to self-promote.

## Delivery phases
1. **Foundation & security:** additive database migration, public published-job read policy, admin roles, saved jobs, job-alert preferences and ingestion audit log.
2. **Frontend integration:** connect existing public homepage to Supabase; remove sample cards from live results; add filters, job detail, login/profile/CV and application tracker.
3. **Job ingestion:** country-aware Adzuna configuration and separate Jooble key per regional domain; deduplication, expiry handling, rate limits, retries and run logging.
4. **Admin and moderation:** secure admin dashboard, source verification, publish/close workflow and audit trail.
5. **Quality and launch:** mobile/accessibility checks, RLS tests, privacy/terms, retention/deletion controls, broken-link checks and deployment verification.

## Free-tier reality
- Supabase Free currently includes 500 MB database, 1 GB file storage, 5 GB egress and 50,000 monthly active users; inactive free projects can pause after one week. Check current plan limits before launch.
- GitHub Actions scheduled runs can be delayed. The schedule is not a real-time guarantee.
- API access is not synonymous with free unrestricted republication. Review provider terms and obtain any required permission before public/commercial use.
- Adzuna says free API keys are available for evaluation, but its terms distinguish permitted publishing from commercial use and require written agreement for other use cases.
- Jooble's free REST plan is described as 100 requests/day per country key; each country domain requires its own key.
- Therefore “Global” means a worldwide search experience and expandable country coverage, not guaranteed listings in all 195+ countries at launch. Country coverage must be shown honestly based on enabled sources.

## Secrets and safety
Never commit Supabase service-role keys, Adzuna keys, Jooble keys, email-provider credentials or ingestion secrets. Only the Supabase publishable/anon key belongs in browser config, with RLS correctly enforced.
CVs are private personal data. Use private storage, owner-only access, explicit consent, deletion controls and a retention policy. Do not expose CV URLs publicly.

## Deployment / acceptance checklist
- Existing profiles, jobs, applications and CV objects remain intact.
- Anonymous visitor can search published jobs but cannot read private profiles/CVs/applications.
- Candidate can only read/update their own profile, CV metadata, saved jobs, alerts and applications.
- Non-admin cannot create, edit, publish or delete jobs.
- Admin can moderate jobs; admin role cannot be self-assigned.
- Jobs are deduplicated by provider + external ID; expired jobs are hidden.
- Every listing shows source and original apply URL; no false claim that CareerHub submitted an employer application.
- Search and account flows work on desktop and mobile.
- Free-tier usage and provider quotas are monitored.

## Immediate next steps requiring owner-side setup
1. Confirm the Supabase project intended for this website and verify that migration `001_init.sql` is already applied.
2. Add the new migration `002_careerhub_global_platform.sql` in Supabase SQL Editor only after reviewing the existing schema.
3. Register approved provider API keys for each supported market and save them as server-side secrets.
4. Add the first admin user ID through the trusted SQL Editor process.
5. Run end-to-end tests before switching the public website from demo to live data.
