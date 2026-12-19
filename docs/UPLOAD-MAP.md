# Where each file goes

| File/folder | Destination |
|---|---|
| Entire project except local `.env` | GitHub repository root |
| `supabase/migrations/001_init.sql` | Supabase SQL Editor (paste and Run) |
| `supabase/functions/ingest-jobs/index.ts` | Supabase Edge Function via Supabase CLI |
| `frontend/config.js` | Edit locally, then commit public Supabase URL + anon key |
| `.github/workflows/job-sync.yml` | GitHub Actions automatically detects it |
| `INGEST_SECRET`, provider keys | Supabase Function Secrets and GitHub Actions Secrets as described in setup guide |
| `frontend/` | Static website hosting root |

There is **one SQL migration file** in this package. The TypeScript function is not SQL and must not be pasted into SQL Editor.
