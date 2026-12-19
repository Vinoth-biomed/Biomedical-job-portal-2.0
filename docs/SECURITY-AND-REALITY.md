# Security and operational reality

- Supabase RLS restricts profile, CV and application data to the owner; job listings are readable to authenticated users.
- Use strong passwords, email verification, rate limits and backups before production.
- Keep API keys and the Supabase service-role key only in Supabase secrets.
- This baseline CV score is simple keyword overlap, not a validated AI score and not a hiring decision.
- The starter does not parse PDF/DOCX contents; users enter skills manually.
- The starter does not submit applications to arbitrary employers or read employer email replies.
- Twice-daily sync is scheduled; it is not live streaming. GitHub Actions can be delayed.
- Free service tiers change and have quotas. Review current provider pricing before public launch.
